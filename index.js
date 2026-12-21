/**
 * Acompanhamento de preços de placas LGA 1700 com 4 slots DDR4.
 *
 * O host publica as rotas sob `/placas-preco`, busca os preços no
 * servidor nos dois caminhos (direto e Chromium) e grava o estado em
 * JSON atômico. O cliente fica em `client.js`. Nenhuma coleta roda na
 * montagem do plugin: só o botão atualizar do painel dispara rede.
 *
 * @module dsh-placas-preco
 */

import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

import { collectAll } from './lib/collect.js';
import { Config, resolveConfig } from './lib/config.js';
import { fetchBrowser, fetchDirect } from './lib/fetch-page.js';
import { createMlAuth, REDIRECT_URI, searchBoard } from './lib/adapters/mercadolivre.js';
import { createRoutes, PREFIX, RouteError } from './lib/routes.js';
import { normalizeSettings, openStateStore } from './lib/state.js';

/** Lê a versão a cada montagem, para refletir o pacote em disco. */
function readVersion() {
  try {
    return JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')).version;
  } catch {
    return 'desconhecida';
  }
}

/** Lê o catálogo de placas e lojas. */
function loadCatalog() {
  const parsed = JSON.parse(readFileSync(new URL('./config.json', import.meta.url), 'utf8'));
  return {
    boards: Array.isArray(parsed.boards) ? parsed.boards : [],
    stores: Array.isArray(parsed.stores) ? parsed.stores : [],
  };
}

export { Config };

/** Nome estável do plugin no cordis. */
export const name = 'placas-preco';

/** Serviços que precisam existir antes das rotas subirem. */
export const inject = ['webServer'];

/**
 * Monta as rotas do painel.
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {object} applied configuração já validada pelo Schemastery
 */
export function apply(ctx, applied) {
  const config = resolveConfig(applied);
  const logger = ctx.logger?.('placas-preco') ?? console;
  const dshHome = process.env.DSH_HOME ?? join(homedir(), '.dsh');
  const dataDir = config.dataDir !== '' ? config.dataDir : join(dshHome, 'dsh-placas-preco');
  const catalog = loadCatalog();
  const store = openStateStore({ dir: dataDir, logger });
  const credentials = typeof ctx.get === 'function' ? ctx.get('credentials') : ctx.credentials;
  const mlAuth = createMlAuth({ credentials });

  /**
   * @param {unknown} error
   * @returns {never}
   */
  function mlFail(error) {
    if (error?.code === 'ml-app-not-configured' || error?.code === 'ml-not-connected') {
      throw new RouteError(400, 'bad-request', 'Configure primeiro o aplicativo na seção Mercado Livre.');
    }
    if (error?.code === 'ml-api-error') {
      throw new RouteError(502, 'mercadolivre-error', 'O Mercado Livre recusou o pedido. Confira o código e tente de novo.');
    }
    throw error;
  }

  async function mlSaveCredentials(input) {
    try {
      await mlAuth.saveAppCredentials(input);
    } catch (error) {
      mlFail(error);
    }
    return mlAuth.status();
  }

  async function mlExchange(code, redirectUri) {
    try {
      return await mlAuth.exchange(code, redirectUri ?? REDIRECT_URI);
    } catch (error) {
      return mlFail(error);
    }
  }

  /**
   * @param {object} board
   */
  async function mlCollect(board) {
    const accessToken = await mlAuth.getAccessToken();
    return searchBoard({ board, accessToken });
  }

  /**
   * Junta os padrões do manifesto com os ajustes salvos pelo painel.
   * @param {object} saved
   */
  function effectiveSettings(saved) {
    const merged = { ...config, ...normalizeSettings(saved) };
    return {
      timeoutDirectSegundos: merged.timeoutDirectSegundos,
      timeoutBrowserSegundos: merged.timeoutBrowserSegundos,
      chromiumPath: merged.chromiumPath,
      usarNavegador: merged.usarNavegador,
      concorrencia: merged.concorrencia,
      lojasAtivas: Array.isArray(merged.lojasAtivas) ? merged.lojasAtivas : undefined,
      directTimeoutMs: merged.timeoutDirectSegundos * 1000,
      browserTimeoutMs: merged.timeoutBrowserSegundos * 1000,
      allowBrowser: merged.usarNavegador !== false,
      concurrency: merged.concorrencia,
      activeStores: Array.isArray(merged.lojasAtivas) && merged.lojasAtivas.length > 0 ? merged.lojasAtivas : undefined,
    };
  }

  async function getSettings() {
    const state = await store.read();
    return { ...effectiveSettings(state.settings), stores: catalog.stores, dataDir };
  }

  async function applySettings(patch) {
    const clean = normalizeSettings(patch);
    await store.update((draft) => {
      draft.settings = { ...draft.settings, ...clean };
      return draft;
    });
    return getSettings();
  }

  async function getState() {
    const state = await store.read();
    return { ...state, boards: catalog.boards, stores: catalog.stores };
  }

  async function applyTarget(boardId, centavos) {
    return store.update((draft) => {
      if (centavos === null) delete draft.targets[boardId];
      else draft.targets[boardId] = centavos;
      return draft;
    });
  }

  async function refresh() {
    const state = await store.read();
    const settings = effectiveSettings(state.settings);
    const result = await collectAll({
      boards: catalog.boards,
      stores: catalog.stores,
      settings: {
        directTimeoutMs: settings.directTimeoutMs,
        browserTimeoutMs: settings.browserTimeoutMs,
        allowBrowser: settings.allowBrowser,
        concurrency: settings.concurrency,
        activeStores: settings.activeStores,
      },
      fetchDirect: (url, opts) => fetchDirect(url, opts),
      fetchBrowser: (url, opts) => fetchBrowser(url, { ...opts, chromiumPath: settings.chromiumPath }),
      mlCollect,
      previousOffers: state.offers,
    });
    await store.update((draft) => {
      draft.offers = result.offers;
      draft.storeStatus = result.storeStatus;
      draft.history = [...draft.history, ...result.snapshots];
      return draft;
    });
    return { offers: result.offers.length, collectedAt: result.collectedAt, stores: result.storeStatus };
  }

  const handler = createRoutes({
    version: readVersion(),
    loadedAt: new Date().toISOString(),
    logger,
    getState,
    getSettings,
    applySettings,
    applyTarget,
    refresh,
    mlStatus: () => mlAuth.status(),
    mlSaveCredentials,
    mlExchange,
  });

  ctx.effect(() => {
    const dispose = ctx.webServer.register({ kind: 'prefix', path: PREFIX, handler });
    return () => {
      if (typeof dispose === 'function') dispose();
    };
  }, 'placas-preco: rotas');
}
