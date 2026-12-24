/**
 * Estado do painel: preços alvo, última coleta e histórico.
 *
 * O arquivo fica em `$DSH_HOME/dsh-placas-preco/state.json` e é gravado
 * por troca atômica (temporário + fsync + rename). Documento corrompido
 * ou grande demais degrada para o estado vazio com aviso no log: o
 * painel abre, nunca cai.
 *
 * @module dsh-placas-preco/state
 */

import { mkdir, open, readFile, rename, unlink } from 'node:fs/promises';
import { join } from 'node:path';

const MAX_STATE_BYTES = 2 * 1024 * 1024;

/** Máximo de registros de histórico guardados. */
export const HISTORY_LIMIT = 2000;

const STORE_STATUSES = new Set(['ok', 'blocked', 'error', 'empty']);
const KNOWN_SETTINGS = [
  'timeoutDirectSegundos',
  'timeoutBrowserSegundos',
  'chromiumPath',
  'usarNavegador',
  'concorrencia',
  'lojasAtivas',
  'descobrirPlacas',
];

/** @returns {object} estado vazio */
export function emptyState() {
  return {
    version: 1,
    targets: {},
    settings: {},
    offers: [],
    storeStatus: {},
    history: [],
    lastCollectedAt: null,
    discoveredBoards: [],
    pendingCandidates: [],
    dismissedKeys: [],
    lastDiscoveryAt: null,
  };
}

/**
 * Hora de um texto ISO, ou NaN quando ausente ou inválido.
 * @param {unknown} value
 * @returns {number}
 */
function timeOfText(value) {
  if (typeof value !== 'string' || value.trim() === '') return Number.NaN;
  return Date.parse(value);
}

/**
 * Maior horário válido entre os textos dados, ou null sem nenhum válido.
 * @param {unknown[]} values
 * @returns {string|null}
 */
function latestTextTime(values) {
  let best = null;
  let bestTime = Number.NaN;
  for (const value of values) {
    const time = timeOfText(value);
    if (Number.isNaN(time)) continue;
    if (best === null || time > bestTime) {
      best = value;
      bestTime = time;
    }
  }
  return best;
}

/** @param {unknown} value @returns {boolean} */
function isText(value) {
  return typeof value === 'string' && value.trim() !== '';
}

/** @param {unknown} value @returns {number|null} centavos inteiros positivos */
function positiveCents(value) {
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : null;
}

/** @param {unknown} value @returns {number|null} centavos inteiros ou zero */
function nonNegativeCents(value) {
  if (value === null || value === undefined) return null;
  return Number.isFinite(value) && value >= 0 ? Math.floor(value) : null;
}

/**
 * Normaliza as configurações mutáveis vindas do painel.
 * @param {unknown} raw
 * @returns {object}
 */
export function normalizeSettings(raw) {
  const settings = {};
  if (raw === null || typeof raw !== 'object') return settings;
  const bounded = (value, min, max) =>
    Number.isFinite(value) ? Math.min(max, Math.max(min, Math.floor(value))) : undefined;
  const direct = bounded(raw.timeoutDirectSegundos, 1, 120);
  if (direct !== undefined) settings.timeoutDirectSegundos = direct;
  const browser = bounded(raw.timeoutBrowserSegundos, 5, 300);
  if (browser !== undefined) settings.timeoutBrowserSegundos = browser;
  const concurrency = bounded(raw.concorrencia, 1, 8);
  if (concurrency !== undefined) settings.concorrencia = concurrency;
  if (typeof raw.chromiumPath === 'string') settings.chromiumPath = raw.chromiumPath.slice(0, 500);
  if (typeof raw.usarNavegador === 'boolean') settings.usarNavegador = raw.usarNavegador;
  if (typeof raw.descobrirPlacas === 'boolean') settings.descobrirPlacas = raw.descobrirPlacas;
  if (Array.isArray(raw.lojasAtivas)) {
    settings.lojasAtivas = raw.lojasAtivas.filter(isText).map((id) => id.trim().slice(0, 80));
  }
  return settings;
}

const DISCOVERY_EVIDENCE = new Set(['titulo-4-slots', 'pagina-4-slots', 'provavel-chipset']);
const DISCOVERED_BOARD_LIMIT = 30;
const CANDIDATE_LIMIT = 30;
const DISMISSED_LIMIT = 200;

/**
 * Lista de tokens de uma regra de título, em minúsculas e sem repetição vazia.
 * @param {unknown} value
 * @returns {string[]}
 */
function tokenList(value) {
  if (!Array.isArray(value)) return [];
  const out = [];
  for (const item of value) {
    if (isText(item)) out.push(item.trim().toLowerCase().slice(0, 60));
  }
  return out;
}

/**
 * Normaliza uma placa descoberta aprovada para o formato do catálogo.
 * @param {unknown} raw
 * @returns {object|null}
 */
function normalizeDiscoveredBoard(raw) {
  if (raw === null || typeof raw !== 'object') return null;
  if (!isText(raw.id) || !isText(raw.nome) || !isText(raw.fabricante)) return null;
  const matchSequence = tokenList(raw.matchSequence);
  if (matchSequence.length === 0) return null;
  const includeGroups = Array.isArray(raw.includeAny)
    ? raw.includeAny.map((group) => tokenList(group)).filter((group) => group.length > 0)
    : [];
  const board = {
    id: raw.id.trim().slice(0, 120),
    nome: raw.nome.trim().slice(0, 160),
    fabricante: raw.fabricante.trim().slice(0, 80),
    searchTerm: isText(raw.searchTerm) ? raw.searchTerm.trim().slice(0, 200) : raw.nome.trim().slice(0, 160),
    matchSequence,
    includeAny: includeGroups.length > 0 ? includeGroups : [['ddr4'], ['d4']],
    excludeTokens: tokenList(raw.excludeTokens),
  };
  if (Number.isFinite(raw.kabumCode) && raw.kabumCode > 0) board.kabumCode = Math.floor(raw.kabumCode);
  if (isText(raw.kabumSearchTerm)) board.kabumSearchTerm = raw.kabumSearchTerm.trim().slice(0, 200);
  return board;
}

/**
 * Normaliza uma candidata pendente de descoberta.
 * @param {unknown} raw
 * @returns {object|null}
 */
function normalizeCandidate(raw) {
  if (raw === null || typeof raw !== 'object' || !isText(raw.key)) return null;
  const board = normalizeDiscoveredBoard(raw.board);
  if (!board) return null;
  const pix = nonNegativeCents(raw.pixCentavos);
  const card = nonNegativeCents(raw.cardCentavos);
  if (pix === null && card === null) return null;
  // Mantém o texto somente quando é data válida, senão vazio.
  const seenAt = (value) => (!Number.isNaN(timeOfText(value)) ? value : '');
  return {
    key: raw.key.trim().slice(0, 200),
    nome: isText(raw.nome) ? raw.nome.trim().slice(0, 160) : board.nome,
    fabricante: isText(raw.fabricante) ? raw.fabricante.trim().slice(0, 80) : board.fabricante,
    chipset: typeof raw.chipset === 'string' ? raw.chipset.trim().slice(0, 40) : '',
    evidence: DISCOVERY_EVIDENCE.has(raw.evidence) ? raw.evidence : 'provavel-chipset',
    board,
    title: typeof raw.title === 'string' ? raw.title.slice(0, 300) : '',
    url: typeof raw.url === 'string' ? raw.url.slice(0, 1000) : '',
    storeId: typeof raw.storeId === 'string' ? raw.storeId.trim().slice(0, 80) : '',
    pixCentavos: pix,
    cardCentavos: card,
    sellerName: typeof raw.sellerName === 'string' ? raw.sellerName.trim().slice(0, 120) : undefined,
    storeCount: Number.isFinite(raw.storeCount) && raw.storeCount >= 1 ? Math.floor(raw.storeCount) : 1,
    firstSeenAt: seenAt(raw.firstSeenAt),
    lastSeenAt: seenAt(raw.lastSeenAt),
  };
}

/**
 * Normaliza qualquer documento para o formato conhecido.
 * @param {unknown} raw
 * @returns {object}
 */
export function normalizeState(raw) {
  const state = emptyState();
  if (raw === null || typeof raw !== 'object') return state;

  if (raw.targets !== null && typeof raw.targets === 'object') {
    for (const [boardId, value] of Object.entries(raw.targets)) {
      const cents = positiveCents(value);
      if (isText(boardId) && cents !== null) state.targets[boardId.trim()] = cents;
    }
  }

  state.settings = normalizeSettings(raw.settings);

  if (Array.isArray(raw.offers)) {
    for (const offer of raw.offers) {
      if (offer === null || typeof offer !== 'object') continue;
      if (!isText(offer.boardId) || !isText(offer.storeId)) continue;
      const pix = nonNegativeCents(offer.pixCentavos);
      const card = nonNegativeCents(offer.cardCentavos);
      if (pix === null && card === null) continue;
      state.offers.push({
        boardId: offer.boardId.trim(),
        storeId: offer.storeId.trim(),
        title: typeof offer.title === 'string' ? offer.title.slice(0, 300) : '',
        url: typeof offer.url === 'string' ? offer.url.slice(0, 1000) : '',
        pixCentavos: pix,
        cardCentavos: card,
        sellerName: typeof offer.sellerName === 'string' ? offer.sellerName.slice(0, 120) : undefined,
        via: offer.via === 'browser' ? 'browser' : offer.via === 'api' ? 'api' : 'direct',
        collectedAt: typeof offer.collectedAt === 'string' ? offer.collectedAt : '',
      });
    }
  }

  if (raw.storeStatus !== null && typeof raw.storeStatus === 'object') {
    for (const [storeId, entry] of Object.entries(raw.storeStatus)) {
      if (!isText(storeId) || entry === null || typeof entry !== 'object') continue;
      if (!STORE_STATUSES.has(entry.status)) continue;
      state.storeStatus[storeId.trim()] = {
        status: entry.status,
        reason: typeof entry.reason === 'string' ? entry.reason.slice(0, 120) : undefined,
        via: entry.via === 'browser' ? 'browser' : entry.via === 'api' ? 'api' : entry.via === 'direct' ? 'direct' : undefined,
        collectedAt: typeof entry.collectedAt === 'string' ? entry.collectedAt : '',
      };
    }
  }

  if (Array.isArray(raw.history)) {
    const kept = [];
    for (const item of raw.history) {
      if (item === null || typeof item !== 'object') continue;
      if (!isText(item.boardId) || !isText(item.storeId)) continue;
      const cents = nonNegativeCents(item.pixCentavos);
      if (cents === null) continue;
      kept.push({ ...item, boardId: item.boardId.trim(), storeId: item.storeId.trim(), pixCentavos: cents });
    }
    state.history = kept.slice(-HISTORY_LIMIT);
  }

  if (!Number.isNaN(timeOfText(raw.lastCollectedAt))) {
    state.lastCollectedAt = raw.lastCollectedAt;
  } else {
    state.lastCollectedAt = latestTextTime([
      ...state.offers.map((offer) => offer.collectedAt),
      ...Object.values(state.storeStatus).map((entry) => entry.collectedAt),
      ...state.history.map((item) => item.at),
    ]);
  }

  if (Array.isArray(raw.discoveredBoards)) {
    const seen = new Set();
    for (const item of raw.discoveredBoards) {
      const board = normalizeDiscoveredBoard(item);
      if (!board || seen.has(board.id)) continue;
      seen.add(board.id);
      state.discoveredBoards.push(board);
      if (state.discoveredBoards.length >= DISCOVERED_BOARD_LIMIT) break;
    }
  }

  if (Array.isArray(raw.pendingCandidates)) {
    const seen = new Set();
    for (const item of raw.pendingCandidates) {
      const candidate = normalizeCandidate(item);
      if (!candidate || seen.has(candidate.key)) continue;
      seen.add(candidate.key);
      state.pendingCandidates.push(candidate);
      if (state.pendingCandidates.length >= CANDIDATE_LIMIT) break;
    }
  }

  if (Array.isArray(raw.dismissedKeys)) {
    const seen = new Set();
    for (const item of raw.dismissedKeys) {
      if (!isText(item)) continue;
      const key = item.trim().slice(0, 200);
      if (seen.has(key)) continue;
      seen.add(key);
      state.dismissedKeys.push(key);
    }
    state.dismissedKeys = state.dismissedKeys.slice(-DISMISSED_LIMIT);
  }

  state.lastDiscoveryAt = !Number.isNaN(timeOfText(raw.lastDiscoveryAt)) ? raw.lastDiscoveryAt : null;

  return state;
}

/**
 * Abre o store do estado.
 * @param {{ dir: string, logger?: object, now?: () => number }} options
 */
export function openStateStore(options) {
  const dir = options.dir;
  const now = options.now ?? Date.now;
  const logger = options.logger;
  const file = join(dir, 'state.json');

  async function read() {
    let raw;
    try {
      raw = await readFile(file, 'utf8');
    } catch (error) {
      if (error?.code === 'ENOENT') return emptyState();
      logger?.warn?.(`estado ilegível (${file}): ${error?.message ?? error}`);
      return emptyState();
    }
    if (raw.length > MAX_STATE_BYTES) {
      logger?.warn?.(`estado grande demais (${raw.length} bytes); usando estado vazio`);
      return emptyState();
    }
    try {
      return normalizeState(JSON.parse(raw));
    } catch (error) {
      logger?.warn?.(`estado corrompido (${file}): ${error?.message ?? error}`);
      return emptyState();
    }
  }

  async function write(state) {
    await mkdir(dir, { recursive: true });
    const normalized = normalizeState(state);
    const temp = join(dir, `.state.${process.pid}.${now()}.tmp`);
    const handle = await open(temp, 'w', 0o600);
    try {
      await handle.writeFile(`${JSON.stringify(normalized, null, 2)}\n`, 'utf8');
      await handle.sync();
    } finally {
      await handle.close();
    }
    try {
      await rename(temp, file);
    } catch (error) {
      await unlink(temp).catch(() => undefined);
      throw error;
    }
    return normalized;
  }

  let chain = Promise.resolve();

  /**
   * Aplica uma mudança sobre uma cópia do estado atual e grava.
   * @param {(draft: object) => object|Promise<object>} mutator
   */
  function update(mutator) {
    const run = chain.then(async () => {
      const current = await read();
      const draft = structuredClone(current);
      const next = (await mutator(draft)) ?? draft;
      return write(next);
    });
    chain = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }

  return { dir, file, read, write, update, normalizeSettings, KNOWN_SETTINGS };
}

export default { openStateStore, normalizeState, normalizeSettings, emptyState };
