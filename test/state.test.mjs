import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { normalizeState, openStateStore } from '../lib/state.js';

async function withStore(fn) {
  const dir = await mkdtemp(join(tmpdir(), 'placas-preco-'));
  try {
    await fn(dir, openStateStore({ dir }));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test('estado vazio quando o arquivo não existe', async () => {
  await withStore(async (_dir, store) => {
    const state = await store.read();
    assert.equal(state.version, 1);
    assert.deepEqual(state.targets, {});
    assert.deepEqual(state.offers, []);
    assert.deepEqual(state.history, []);
  });
});

test('grava alvo e relê o mesmo valor', async () => {
  await withStore(async (_dir, store) => {
    await store.update((draft) => {
      draft.targets['asus-prime-b760m-a-d4'] = 90000;
      return draft;
    });
    const state = await store.read();
    assert.equal(state.targets['asus-prime-b760m-a-d4'], 90000);
  });
});

test('arquivo corrompido volta ao estado vazio sem lançar erro', async () => {
  await withStore(async (dir, store) => {
    await writeFile(join(dir, 'state.json'), '{quebrado', 'utf8');
    const state = await store.read();
    assert.equal(state.version, 1);
    assert.deepEqual(state.targets, {});
  });
});

test('normalização descarta alvo inválido e oferta sem placa', () => {
  const state = normalizeState({
    version: 1,
    targets: { ok: 100, ruim: -5, texto: 'mil' },
    offers: [
      { boardId: 'ok', storeId: 'kabum', pixCentavos: 100 },
      { storeId: 'kabum', pixCentavos: 100 },
      { boardId: 'ok', storeId: 'kabum', pixCentavos: 'caro' },
    ],
    history: [{ at: '2026-12-20T00:00:00.000Z', boardId: 'ok', storeId: 'kabum', pixCentavos: 100 }],
    storeStatus: { falha: { status: 'error', reason: 'HTTP 403', collectedAt: '2026-12-20T00:00:00.000Z' } },
  });
  assert.deepEqual(state.targets, { ok: 100 });
  assert.equal(state.storeStatus.falha.reason, 'HTTP 403');
  assert.equal(state.offers.length, 1);
  assert.equal(state.history.length, 1);
});

test('histórico acima do limite mantém os registros mais recentes', () => {
  const history = Array.from({ length: 2100 }, (_item, i) => ({
    at: `2026-12-20T00:00:${String(i % 60).padStart(2, '0')}.000Z`,
    boardId: 'b',
    storeId: 'kabum',
    pixCentavos: i,
    seq: i,
  }));
  const state = normalizeState({ version: 1, history });
  assert.equal(state.history.length, 2000);
  assert.equal(state.history[state.history.length - 1].seq, 2099);
});

test('estado vazio tem última coleta nula', async () => {
  await withStore(async (_dir, store) => {
    const state = await store.read();
    assert.equal(state.lastCollectedAt, null);
  });
});

test('normalização preserva última coleta válida', () => {
  const state = normalizeState({ version: 1, lastCollectedAt: '2026-12-23T23:41:20.000Z' });
  assert.equal(state.lastCollectedAt, '2026-12-23T23:41:20.000Z');
});

test('normalização descarta última coleta inválida sem outra fonte', () => {
  assert.equal(normalizeState({ version: 1, lastCollectedAt: 'ontem' }).lastCollectedAt, null);
  assert.equal(normalizeState({ version: 1, lastCollectedAt: 123 }).lastCollectedAt, null);
});

test('estado antigo sem o campo deriva a coleta mais recente gravada', () => {
  const state = normalizeState({
    version: 1,
    offers: [{ boardId: 'ok', storeId: 'kabum', pixCentavos: 100, collectedAt: '2026-12-20T12:00:00.000Z' }],
    storeStatus: { kabum: { status: 'ok', collectedAt: '2026-12-22T12:00:00.000Z' } },
    history: [{ at: '2026-12-21T12:00:00.000Z', boardId: 'ok', storeId: 'kabum', pixCentavos: 100 }],
  });
  assert.equal(state.lastCollectedAt, '2026-12-22T12:00:00.000Z');
});

test('derivação ignora horário inválido em oferta antiga', () => {
  const state = normalizeState({
    version: 1,
    offers: [{ boardId: 'ok', storeId: 'kabum', pixCentavos: 100, collectedAt: 'sem-data' }],
  });
  assert.equal(state.lastCollectedAt, null);
});

test('última coleta gravada volta na releitura', async () => {
  await withStore(async (_dir, store) => {
    await store.update((draft) => {
      draft.lastCollectedAt = '2026-12-23T23:41:20.000Z';
      return draft;
    });
    const state = await store.read();
    assert.equal(state.lastCollectedAt, '2026-12-23T23:41:20.000Z');
  });
});

const DISCOVERED_BOARD = {
  id: 'asrock-b760m-pro-rs-d4',
  nome: 'ASRock B760M Pro Rs D4',
  fabricante: 'ASRock',
  searchTerm: 'B760M PRO RS D4',
  matchSequence: ['b760m', 'pro', 'rs'],
  includeAny: [['ddr4'], ['d4']],
  excludeTokens: ['ddr5'],
};

test('normalização guarda descoberta, candidatos, ignorados e data', () => {
  const state = normalizeState({
    version: 1,
    discoveredBoards: [DISCOVERED_BOARD, { id: 'x' }],
    pendingCandidates: [{
      key: 'asrock:b760m-pro-rs',
      nome: DISCOVERED_BOARD.nome,
      fabricante: 'ASRock',
      evidence: 'pagina-4-slots',
      board: DISCOVERED_BOARD,
      title: 'Placa Mãe ASRock B760M Pro RS/D4',
      url: 'https://loja.local/p',
      storeId: 'kabum',
      pixCentavos: 85000,
      cardCentavos: 99900,
      storeCount: 2,
      firstSeenAt: '2026-12-23T20:00:00.000Z',
      lastSeenAt: '2026-12-23T20:00:00.000Z',
    }, { key: '' }],
    dismissedKeys: ['msi:z790-x', 'msi:z790-x', 42],
    lastDiscoveryAt: '2026-12-23T20:00:00.000Z',
    settings: { descobrirPlacas: false },
  });
  assert.equal(state.discoveredBoards.length, 1);
  assert.equal(state.discoveredBoards[0].id, 'asrock-b760m-pro-rs-d4');
  assert.deepEqual(state.discoveredBoards[0].matchSequence, ['b760m', 'pro', 'rs']);
  assert.equal(state.pendingCandidates.length, 1);
  assert.equal(state.pendingCandidates[0].evidence, 'pagina-4-slots');
  assert.deepEqual(state.dismissedKeys, ['msi:z790-x']);
  assert.equal(state.lastDiscoveryAt, '2026-12-23T20:00:00.000Z');
  assert.equal(state.settings.descobrirPlacas, false);
});

test('normalização descarta data de descoberta inválida e setting não booleano', () => {
  const state = normalizeState({ version: 1, lastDiscoveryAt: 'ontem', settings: { descobrirPlacas: 'sim' } });
  assert.equal(state.lastDiscoveryAt, null);
  assert.equal(state.settings.descobrirPlacas, undefined);
});

test('descoberta gravada volta na releitura', async () => {
  await withStore(async (_dir, store) => {
    await store.update((draft) => {
      draft.discoveredBoards = [DISCOVERED_BOARD];
      draft.dismissedKeys = ['msi:z790-x'];
      draft.lastDiscoveryAt = '2026-12-23T20:00:00.000Z';
      return draft;
    });
    const state = await store.read();
    assert.equal(state.discoveredBoards[0].id, 'asrock-b760m-pro-rs-d4');
    assert.deepEqual(state.dismissedKeys, ['msi:z790-x']);
    assert.equal(state.lastDiscoveryAt, '2026-12-23T20:00:00.000Z');
  });
});

test('arquivo gravado é JSON válido em disco', async () => {
  await withStore(async (dir, store) => {
    await store.update((draft) => {
      draft.settings.chromiumPath = '/usr/bin/chromium';
      return draft;
    });
    const raw = JSON.parse(await readFile(join(dir, 'state.json'), 'utf8'));
    assert.equal(raw.settings.chromiumPath, '/usr/bin/chromium');
  });
});
