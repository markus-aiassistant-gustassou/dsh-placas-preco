/**
 * Descoberta de placas LGA 1700 DDR4 fora do catálogo.
 *
 * Uma busca genérica por loja ativa, leitura de todos os cartões e
 * classificação por título. O mesmo modelo visto em lojas diferentes
 * vira um candidato só. Candidatas prováveis podem ser confirmadas
 * pela página do produto, sempre pela leitura direta. Nada aqui grava
 * estado: quem chama persiste através da mescla de candidatos.
 *
 * @module dsh-placas-preco/discover
 */

import { parseKabumSearchHtmlAll } from './adapters/kabum.js';
import { htmlToText, parseListingHtmlAll } from './adapters/listing.js';
import { parseVtexHtml } from './adapters/vtex.js';
import { pool, searchUrlFor } from './collect.js';
import { classifyDiscoveryTitle, slotEvidence, titleMatchesBoard } from './modelo.js';

/** Termo único da busca genérica de descoberta. */
export const GENERIC_TERM = 'placa mae lga 1700 ddr4';

const DAY_MS = 24 * 60 * 60 * 1000;
const DEFAULT_PRODUCT_CHECKS = 8;

/**
 * A descoberta está vencida? Sem registro válido, sim.
 * @param {unknown} lastDiscoveryAt
 * @param {number} nowMs
 * @returns {boolean}
 */
export function discoveryDue(lastDiscoveryAt, nowMs) {
  const last = typeof lastDiscoveryAt === 'string' ? Date.parse(lastDiscoveryAt) : Number.NaN;
  if (Number.isNaN(last)) return true;
  return nowMs - last >= DAY_MS;
}

/**
 * Escolhe o tradutor de leitura completa conforme o tipo da loja.
 * @param {object} store
 * @param {string} html
 * @param {string} url
 * @returns {object[]}
 */
function parseAllFor(store, html, url) {
  if (store.tipo === 'vtex') return parseVtexHtml(html, null, url);
  if (store.tipo === 'kabum') return parseKabumSearchHtmlAll(html);
  return parseListingHtmlAll(html, url);
}

/**
 * Peso da evidência: provável vale menos que prova de 4 slots.
 * @param {string|undefined} evidence
 * @returns {number}
 */
function evidenceRank(evidence) {
  return evidence === 'provavel-chipset' ? 1 : 2;
}

/**
 * Preço efetivo para comparar ofertas, Pix com reserva no cartão.
 * @param {object} offer
 * @returns {number}
 */
function effectivePrice(offer) {
  return offer.pixCentavos ?? offer.cardCentavos ?? Number.MAX_SAFE_INTEGER;
}

/**
 * Monta a candidata agregada a partir do título classificado e da oferta.
 * @param {object} classified
 * @param {object} offer
 * @param {string} storeId
 * @returns {object} candidata agregada
 */
function candidateFrom(classified, offer, storeId) {
  const board = { ...classified.board };
  const code = Number(offer.code);
  if (storeId === 'kabum' && Number.isFinite(code) && code > 0) {
    board.kabumCode = code;
    const brandToken = classified.key.split(':')[0];
    const core = board.id.startsWith(`${brandToken}-`) ? board.id.slice(brandToken.length + 1) : board.id;
    board.kabumSearchTerm = `placa-mae-${core}`;
  }
  return {
    key: classified.key,
    nome: classified.nome,
    fabricante: classified.fabricante,
    chipset: classified.chipset,
    evidence: classified.evidence,
    board,
    title: offer.title ?? '',
    url: offer.url && offer.url !== '' ? offer.url : '',
    storeId,
    pixCentavos: offer.pixCentavos ?? null,
    cardCentavos: offer.cardCentavos ?? null,
    sellerName: offer.sellerName,
    storeCount: 1,
  };
}

// Recorta trechos da página ao redor de menções a slots ou DIMM,
// para a prova valer só para a ficha do produto, e não para kits
// de memória ou recomendações de outros produtos na mesma página.
/**
 * @param {string} text
 * @returns {string}
 */
function memorySpecWindows(text) {
  const windows = [];
  for (const match of text.matchAll(/\b(slots?|dimm)\b/gi)) {
    windows.push(text.slice(Math.max(0, match.index - 240), match.index + 240));
    if (windows.length >= 12) break;
  }
  return windows.join(' ');
}

/**
 * Busca placas novas nas lojas ativas.
 * @param {object} options
 * @param {object[]} options.stores
 * @param {object} [options.settings]
 * @param {(url: string, opts?: object) => Promise<string>} options.fetchDirect
 * @param {(url: string, opts?: object) => Promise<string>} options.fetchBrowser
 * @param {(url: string, opts?: object) => Promise<string>} [options.fetchProductText]
 * @param {() => string} [options.now]
 * @param {number} [options.maxProductChecks]
 * @returns {Promise<{ candidates: object[], at: string }>}
 */
export async function discoverBoards(options) {
  const settings = options.settings ?? {};
  const directTimeoutMs = settings.directTimeoutMs ?? 15000;
  const browserTimeoutMs = settings.browserTimeoutMs ?? 60000;
  const allowBrowser = settings.allowBrowser !== false;
  const concurrency = settings.concurrency ?? 3;
  const now = options.now ?? (() => new Date().toISOString());
  const wanted = Array.isArray(settings.activeStores) && settings.activeStores.length > 0
    ? new Set(settings.activeStores)
    : null;
  const activeStores = (options.stores ?? [])
    .filter((store) => wanted === null || wanted.has(store.id))
    .filter((store) => store.tipo !== 'mercadolivre');

  const found = [];
  // Classifica cada oferta e guarda as candidatas encontradas.
  const recordOffers = (combo, offers) => {
    for (const offer of offers) {
      const classified = classifyDiscoveryTitle(offer.title);
      if (!classified) continue;
      found.push(candidateFrom(classified, offer, combo.store.id));
    }
  };

  const browserQueue = [];
  let respondedStores = 0;
  const combos = activeStores.map((store) => ({
    store,
    url: searchUrlFor(store, { genericTerm: GENERIC_TERM }),
  }));

  await pool(combos, concurrency, async (combo) => {
    try {
      const html = await options.fetchDirect(combo.url, { timeoutMs: directTimeoutMs });
      recordOffers(combo, parseAllFor(combo.store, html, combo.url));
      respondedStores += 1;
    } catch {
      if (allowBrowser) browserQueue.push(combo);
    }
  });

  for (const combo of browserQueue) {
    try {
      const html = await options.fetchBrowser(combo.url, { timeoutMs: browserTimeoutMs });
      recordOffers(combo, parseAllFor(combo.store, html, combo.url));
      respondedStores += 1;
    } catch {
      // Loja que falha na descoberta só não contribui candidatas.
    }
  }

  const byKey = new Map();
  for (const candidate of found) {
    const current = byKey.get(candidate.key);
    if (!current) {
      byKey.set(candidate.key, { ...candidate, seenStores: new Set([candidate.storeId]) });
      continue;
    }
    current.seenStores.add(candidate.storeId);
    const bestEvidence = evidenceRank(candidate.evidence) > evidenceRank(current.evidence)
      ? candidate.evidence
      : current.evidence;
    if (effectivePrice(candidate) < effectivePrice(current)) {
      const { seenStores } = current;
      Object.assign(current, candidate, { seenStores });
    }
    current.evidence = bestEvidence;
  }
  const candidates = [...byKey.values()].map(({ seenStores, ...candidate }) => ({
    ...candidate,
    storeCount: seenStores.size,
  }));

  const fetchProduct = options.fetchProductText ?? options.fetchDirect;
  const maxChecks = options.maxProductChecks ?? DEFAULT_PRODUCT_CHECKS;
  const probable = candidates
    .filter((candidate) => candidate.evidence === 'provavel-chipset' && candidate.url !== '')
    .sort((a, b) => (b.storeCount - a.storeCount) || (effectivePrice(a) - effectivePrice(b)))
    .slice(0, maxChecks);
  const rejected = new Set();
  for (const candidate of probable) {
    try {
      const html = await fetchProduct(candidate.url, { timeoutMs: directTimeoutMs });
      const verdict = slotEvidence(memorySpecWindows(htmlToText(html)));
      if (verdict === '4') candidate.evidence = 'pagina-4-slots';
      else if (verdict === '2') rejected.add(candidate.key);
    } catch {
      // Sem leitura da página, a candidata continua provável.
    }
  }

  return {
    candidates: candidates.filter((candidate) => !rejected.has(candidate.key)),
    at: now(),
    respondedStores,
  };
}

/**
 * Mescla as candidatas encontradas com as pendentes do estado.
 * Remove conhecidas do catálogo, já aprovadas e ignoradas.
 * @param {object[]} previous candidatas pendentes atuais
 * @param {object[]} found candidatas agregadas da descoberta
 * @param {object} [options]
 * @param {object[]} [options.knownBoards]
 * @param {string[]} [options.dismissedKeys]
 * @param {string} [options.nowIso]
 * @param {number} [options.limit]
 * @returns {object[]} candidatas pendentes para gravar
 */
export function mergeCandidates(previous, found, options = {}) {
  const knownBoards = options.knownBoards ?? [];
  const dismissed = new Set(options.dismissedKeys ?? []);
  const nowIso = options.nowIso ?? new Date().toISOString();
  const limit = options.limit ?? 30;

  const knownIds = new Set(knownBoards.map((board) => board.id));
  const knownKeys = new Set();
  for (const board of knownBoards) {
    const classified = classifyDiscoveryTitle(board.nome);
    if (classified) knownKeys.add(classified.key);
  }
  // Verdadeiro quando a candidata já é placa conhecida do catálogo ou aprovada.
  const isKnown = (candidate) =>
    knownIds.has(candidate.board?.id) ||
    knownKeys.has(candidate.key) ||
    knownBoards.some((board) => titleMatchesBoard(candidate.title, board));

  const byKey = new Map();
  for (const candidate of previous ?? []) {
    if (candidate && typeof candidate.key === 'string' && candidate.key !== '') {
      byKey.set(candidate.key, { ...candidate });
    }
  }

  for (const candidate of found ?? []) {
    if (!candidate || typeof candidate.key !== 'string' || candidate.key === '') continue;
    if (dismissed.has(candidate.key) || isKnown(candidate)) {
      byKey.delete(candidate.key);
      continue;
    }
    const current = byKey.get(candidate.key);
    if (!current) {
      byKey.set(candidate.key, {
        key: candidate.key,
        nome: candidate.nome,
        fabricante: candidate.fabricante,
        chipset: candidate.chipset ?? '',
        evidence: candidate.evidence,
        board: candidate.board,
        title: candidate.title,
        url: candidate.url,
        storeId: candidate.storeId,
        pixCentavos: candidate.pixCentavos ?? null,
        cardCentavos: candidate.cardCentavos ?? null,
        sellerName: candidate.sellerName,
        storeCount: candidate.storeCount ?? 1,
        firstSeenAt: nowIso,
        lastSeenAt: nowIso,
      });
      continue;
    }
    current.nome = candidate.nome;
    current.fabricante = candidate.fabricante;
    current.chipset = candidate.chipset ?? current.chipset ?? '';
    current.board = candidate.board;
    current.title = candidate.title;
    current.url = candidate.url;
    current.storeId = candidate.storeId;
    current.pixCentavos = candidate.pixCentavos ?? null;
    current.cardCentavos = candidate.cardCentavos ?? null;
    current.sellerName = candidate.sellerName;
    current.storeCount = Math.max(current.storeCount ?? 1, candidate.storeCount ?? 1);
    if (evidenceRank(candidate.evidence) > evidenceRank(current.evidence)) {
      current.evidence = candidate.evidence;
    }
    current.lastSeenAt = nowIso;
  }

  return [...byKey.values()]
    .filter((candidate) => !dismissed.has(candidate.key) && !isKnown(candidate))
    .sort((a, b) =>
      (evidenceRank(b.evidence) - evidenceRank(a.evidence)) ||
      ((b.storeCount ?? 1) - (a.storeCount ?? 1)) ||
      (effectivePrice(a) - effectivePrice(b)))
    .slice(0, limit);
}

export default { discoverBoards, mergeCandidates, discoveryDue, GENERIC_TERM };
