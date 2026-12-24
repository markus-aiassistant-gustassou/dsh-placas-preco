import assert from 'node:assert/strict';
import { test } from 'node:test';

import { collectAll } from '../lib/collect.js';
import { discoverBoards, discoveryDue, mergeCandidates } from '../lib/discover.js';

const PRIME = {
  id: 'asus-prime-b760m-a-d4',
  nome: 'ASUS Prime B760M-A D4',
  fabricante: 'ASUS',
  searchTerm: 'B760M-A D4',
  matchSequence: ['b760m', 'a'],
  includeAny: [['d4'], ['ddr4']],
  excludeTokens: ['ddr5'],
};

const STORE_A = {
  id: 'loja-a',
  nome: 'Loja A',
  tipo: 'listing',
  searchUrlTemplate: 'https://a.local/busca?q={q}',
};
const STORE_B = {
  id: 'loja-b',
  nome: 'Loja B',
  tipo: 'vtex',
  searchUrlTemplate: 'https://b.local/api/catalog_system/pub/products/search?ft={q}',
};
const STORE_ML = {
  id: 'mercadolivre',
  nome: 'Mercado Livre',
  tipo: 'mercadolivre',
  searchUrlTemplate: 'https://ml.local/{q}',
};

// Monta um cartão de listagem falso com título e preços.
function listingCard(href, title, pix, card) {
  return `<a href="${href}">${title}</a><div>de R$ ${card} por R$ ${pix} à vista no Pix</div>`;
}

const LISTING_HTML = [
  listingCard('/p/prime', 'Placa Mãe ASUS Prime B760M-A D4 LGA 1700 DDR4', '900,00', '999,00'),
  listingCard('/p/asrock', 'Placa Mãe ASRock B760M Pro RS/D4 LGA 1700 DDR4', '850,00', '999,00'),
  listingCard('/p/ddr5', 'Placa Mãe ASUS Prime B760M-A WIFI II DDR5 LGA 1700', '800,00', '899,00'),
].join('\n');

const VTEX_JSON = JSON.stringify([
  {
    productName: 'Placa Mãe ASRock B760M Pro RS/D4 LGA 1700 DDR4',
    link: '/p/asrock-b',
    items: [{ sellers: [{ commertialOffer: { Price: 899, AvailableQuantity: 3, SellerName: 'Loja B' } }] }],
  },
  {
    productName: 'Memória RAM DDR4 16GB 3200MHz',
    link: '/p/ram',
    items: [{ sellers: [{ commertialOffer: { Price: 300, AvailableQuantity: 9, SellerName: 'Loja B' } }] }],
  },
]);

test('descoberta encontra modelo novo uma vez, ignora conhecida e DDR5', async () => {
  const urls = [];
  const found = await discoverBoards({
    stores: [STORE_A, STORE_B, STORE_ML],
    settings: { directTimeoutMs: 1000, browserTimeoutMs: 1000, allowBrowser: false, concurrency: 2 },
    fetchDirect: async (url) => {
      urls.push(url);
      if (url.startsWith('https://a.local/')) return LISTING_HTML;
      if (url.startsWith('https://b.local/')) return VTEX_JSON;
      throw new Error(`url inesperada ${url}`);
    },
    fetchBrowser: async () => { throw new Error('navegador não devia ser chamado'); },
    fetchProductText: async () => '<p>Memória: 4 x DIMM DDR4, até 128 GB</p>',
    now: () => '2026-12-23T20:00:00.000Z',
  });

  assert.equal(found.at, '2026-12-23T20:00:00.000Z');
  // A busca devolve também a Prime conhecida; a mescla com o catálogo a remove.
  assert.equal(found.candidates.length, 2);
  const candidate = found.candidates.find((item) => item.fabricante === 'ASRock');
  assert.ok(candidate);
  assert.equal(mergeCandidates([], found.candidates, {
    knownBoards: [PRIME],
    dismissedKeys: [],
    nowIso: '2026-12-23T20:00:00.000Z',
  }).length, 1);
  assert.equal(candidate.fabricante, 'ASRock');
  assert.equal(candidate.storeCount, 2);
  assert.equal(candidate.evidence, 'pagina-4-slots');
  assert.equal(candidate.pixCentavos, 85000);
  assert.equal(candidate.storeId, 'loja-a');
  assert.ok(urls.some((url) => url.includes('https://a.local/busca?q=placa%20mae%20lga%201700%20ddr4')));
  assert.ok(urls.some((url) => url.includes('ft=placa%20mae%20lga%201700%20ddr4')));
  assert.ok(urls.every((url) => !url.includes('ml.local')));
});

test('mescla não duplica conhecida, respeita ignoradas e preserva primeira aparição', async () => {
  const found = await discoverBoards({
    stores: [STORE_A],
    settings: { directTimeoutMs: 1000, allowBrowser: false, concurrency: 1 },
    fetchDirect: async () => LISTING_HTML,
    fetchBrowser: async () => { throw new Error('sem navegador'); },
    fetchProductText: async () => '<p>sem informação de slots</p>',
    now: () => '2026-12-23T20:00:00.000Z',
  });
  const merged = mergeCandidates([], found.candidates, {
    knownBoards: [PRIME],
    dismissedKeys: [],
    nowIso: '2026-12-23T20:00:00.000Z',
  });
  assert.equal(merged.length, 1);
  assert.equal(merged[0].firstSeenAt, '2026-12-23T20:00:00.000Z');
  assert.equal(merged[0].evidence, 'provavel-chipset');

  const ignored = mergeCandidates(merged, found.candidates, {
    knownBoards: [PRIME],
    dismissedKeys: [merged[0].key],
    nowIso: '2026-12-24T20:00:00.000Z',
  });
  assert.deepEqual(ignored, []);

  const again = mergeCandidates(merged, found.candidates, {
    knownBoards: [PRIME],
    dismissedKeys: [],
    nowIso: '2026-12-24T20:00:00.000Z',
  });
  assert.equal(again.length, 1);
  assert.equal(again[0].firstSeenAt, '2026-12-23T20:00:00.000Z');
  assert.equal(again[0].lastSeenAt, '2026-12-24T20:00:00.000Z');
});

test('placa aprovada é coletada na rodada seguinte pela regra sintetizada', async () => {
  const found = await discoverBoards({
    stores: [STORE_A],
    settings: { directTimeoutMs: 1000, allowBrowser: false, concurrency: 1 },
    fetchDirect: async () => LISTING_HTML,
    fetchBrowser: async () => { throw new Error('sem navegador'); },
    fetchProductText: async () => '<p>4 slots de memória</p>',
    now: () => '2026-12-23T20:00:00.000Z',
  });
  const [candidate] = mergeCandidates([], found.candidates, {
    knownBoards: [PRIME],
    dismissedKeys: [],
    nowIso: '2026-12-23T20:00:00.000Z',
  });
  const otherFormat = listingCard('/p/asrock-2', 'ASRock B760M-PRO RS D4 Placa Mãe LGA 1700', '840,00', '990,00');
  const result = await collectAll({
    boards: [candidate.board],
    stores: [STORE_A],
    settings: { allowBrowser: false, concurrency: 1 },
    fetchDirect: async () => otherFormat,
    fetchBrowser: async () => { throw new Error('sem navegador'); },
    now: () => '2026-12-23T21:00:00.000Z',
  });
  assert.equal(result.offers.length, 1);
  assert.equal(result.offers[0].boardId, candidate.board.id);
  assert.equal(result.offers[0].pixCentavos, 84000);
});

test('evidência forte de uma loja não se perde quando outra loja é mais barata', async () => {
  const listingComSlots = listingCard('/p/asrock-4', 'Placa Mãe ASRock B760M Pro RS/D4 LGA 1700 DDR4 4 Slots', '900,00', '999,00');
  const vtexBarato = JSON.stringify([{
    productName: 'Placa Mãe ASRock B760M Pro RS/D4 LGA 1700 DDR4',
    link: '/p/asrock-b',
    items: [{ sellers: [{ commertialOffer: { Price: 800, AvailableQuantity: 2, SellerName: 'Loja B' } }] }],
  }]);
  const found = await discoverBoards({
    stores: [STORE_A, STORE_B],
    settings: { directTimeoutMs: 1000, allowBrowser: false, concurrency: 2 },
    fetchDirect: async (url) => (url.startsWith('https://a.local/') ? listingComSlots : vtexBarato),
    fetchBrowser: async () => { throw new Error('sem navegador'); },
    fetchProductText: async () => { throw new Error('não devia checar página com evidência forte'); },
    now: () => '2026-12-23T20:00:00.000Z',
  });
  assert.equal(found.candidates.length, 1);
  assert.equal(found.candidates[0].evidence, 'titulo-4-slots');
  assert.equal(found.candidates[0].storeId, 'loja-b');
  assert.equal(found.candidates[0].storeCount, 2);
  assert.equal(found.respondedStores, 2);
});

test('checagem de produto só vale perto de menção a slots ou DIMM', async () => {
  const found = await discoverBoards({
    stores: [STORE_A],
    settings: { directTimeoutMs: 1000, allowBrowser: false, concurrency: 1 },
    fetchDirect: async () => listingCard('/p/asrock', 'Placa Mãe ASRock B760M Pro RS/D4 LGA 1700 DDR4', '850,00', '999,00'),
    fetchBrowser: async () => { throw new Error('sem navegador'); },
    fetchProductText: async () => '<div>Kit upgrade de memória (4x16GB) em promoção</div><p>Especificações completas na página da loja</p>',
    now: () => '2026-12-23T20:00:00.000Z',
  });
  assert.equal(found.candidates.length, 1);
  assert.equal(found.candidates[0].evidence, 'provavel-chipset');
});

test('descoberta sem nenhuma loja respondendo devolve zero respostas', async () => {
  const found = await discoverBoards({
    stores: [STORE_A],
    settings: { directTimeoutMs: 1000, allowBrowser: false, concurrency: 1 },
    fetchDirect: async () => { throw new Error('HTTP 403'); },
    fetchBrowser: async () => { throw new Error('sem navegador'); },
    now: () => '2026-12-23T20:00:00.000Z',
  });
  assert.deepEqual(found.candidates, []);
  assert.equal(found.respondedStores, 0);
});

test('discoveryDue respeita o intervalo de um dia', () => {
  assert.equal(discoveryDue(null, Date.parse('2026-12-23T20:00:00.000Z')), true);
  assert.equal(discoveryDue('2026-12-23T19:00:00.000Z', Date.parse('2026-12-23T20:00:00.000Z')), false);
  assert.equal(discoveryDue('2026-12-22T19:00:00.000Z', Date.parse('2026-12-23T20:00:00.000Z')), true);
});
