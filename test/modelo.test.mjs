import assert from 'node:assert/strict';
import { test } from 'node:test';

import { brlToCentavos, classifyDiscoveryTitle, slotEvidence, titleMatchesBoard, tokensOf } from '../lib/modelo.js';

const PRIME = {
  id: 'asus-prime-b760m-a-d4',
  matchSequence: ['b760m', 'a'],
  includeAny: [['d4'], ['ddr4']],
  excludeTokens: ['ddr5'],
};
const GIGABYTE_WIFI = {
  id: 'gigabyte-b760m-gaming-plus-wifi-ddr4',
  matchSequence: ['b760m', 'gaming', 'plus', 'wifi'],
  includeAny: [['d4'], ['ddr4']],
  excludeTokens: ['ddr5'],
};
const MSI_P = {
  id: 'msi-pro-b760m-p-ddr4',
  matchSequence: ['b760m', 'p'],
  includeAny: [['d4'], ['ddr4']],
  excludeTokens: ['ddr5'],
};

test('brlToCentavos converte valores brasileiros para centavos', () => {
  assert.equal(brlToCentavos('R$ 1.111,10'), 111110);
  assert.equal(brlToCentavos('R$ 799,99'), 79999);
  assert.equal(brlToCentavos('859,14'), 85914);
  assert.equal(brlToCentavos('R$ 83,25'), 8325);
  assert.equal(brlToCentavos('R$ 0,00'), 0);
});

test('brlToCentavos rejeita texto sem valor', () => {
  assert.equal(brlToCentavos('esgotado'), null);
  assert.equal(brlToCentavos(''), null);
  assert.equal(brlToCentavos(undefined), null);
});

test('tokensOf separa modelo e junta wi-fi', () => {
  const tokens = tokensOf('Placa-Mãe Gigabyte B760m Gaming Plus Wi-fi Ddr4');
  assert.ok(tokens.includes('wifi'));
  assert.ok(tokens.includes('b760m'));
  assert.ok(tokens.includes('ddr4'));
  assert.deepEqual(tokensOf('B760M-AYW WIFI'), ['b760m', 'ayw', 'wifi']);
});

test('aceita o título real da Prime B760M-A D4', () => {
  assert.equal(
    titleMatchesBoard('Placa-Mãe ASUS Prime B760M-A, Intel LGA 1700, D4, mATX, DDR4', PRIME),
    true,
  );
});

test('rejeita a variante DDR5 com nome parecido', () => {
  assert.equal(
    titleMatchesBoard('Placa Mãe Asus PRIME B760M-A WIFI II, Intel LGA 1700, mATX, DDR5', PRIME),
    false,
  );
});

test('rejeita o modelo AYW de 2 slots', () => {
  assert.equal(
    titleMatchesBoard('Placa Mãe Asus B760m-ayw Wifi D4 LGA 1700 2xDDR4', PRIME),
    false,
  );
});

test('rejeita o modelo K de 2 slots', () => {
  assert.equal(titleMatchesBoard('Placa Mãe Asus Prime B760m-k D4, Chipset B760', PRIME), false);
});

test('aceita a Gigabyte Gaming Plus WiFi DDR4 com wi-fi separado por hífen', () => {
  assert.equal(
    titleMatchesBoard('Placa Mãe Gigabyte B760m Gaming Plus Wi-fi Ddr4 LGA 1700 4 Slots', GIGABYTE_WIFI),
    true,
  );
});

test('rejeita a Gaming AC de 2 slots', () => {
  assert.equal(
    titleMatchesBoard('Placa Mãe Gigabyte B760m Gaming Ac Ddr4 Wifi 2xDDR4', GIGABYTE_WIFI),
    false,
  );
});

const B660_PRIME = {
  id: 'asus-prime-b660m-a-d4',
  matchSequence: ['b660m', 'a'],
  includeAny: [['d4'], ['ddr4']],
  excludeTokens: ['ddr5'],
};
const B660_TUF = {
  id: 'asus-tuf-b660m-plus-d4',
  matchSequence: ['b660m', 'plus'],
  includeAny: [['d4'], ['ddr4']],
  excludeTokens: ['ddr5'],
};

test('aceita as B660 D4 e não confunde com as B760 de nome igual', () => {
  assert.equal(titleMatchesBoard('Placa-Mãe ASUS Prime B660M-A D4, Intel LGA 1700, mATX, DDR4', B660_PRIME), true);
  assert.equal(titleMatchesBoard('Placa-Mãe ASUS Prime B660M-A D4, Intel LGA 1700, mATX, DDR4', PRIME), false);
  assert.equal(titleMatchesBoard('Placa-Mãe ASUS Prime B760M-A, Intel LGA 1700, D4, mATX, DDR4', B660_PRIME), false);
  assert.equal(titleMatchesBoard('Placa Mãe Asus TUF Gaming B660M-PLUS D4, Intel LGA 1700, mATX, DDR4', B660_TUF), true);
  assert.equal(titleMatchesBoard('Placa Mãe Asus TUF Gaming B760M-PLUS D4, Intel LGA 1700, mATX, DDR4', B660_TUF), false);
});

const TERM_V2 = {
  id: 'maxsun-terminator-b760m-d4-v2',
  matchSequence: ['terminator', 'b760m', 'd4', 'v2'],
  includeAny: [['ddr4']],
  excludeTokens: ['ddr5', 'wifi'],
};
const TERM_WIFI_V2 = {
  id: 'maxsun-terminator-b760m-d4-wifi-v2',
  matchSequence: ['terminator', 'b760m', 'd4', 'wifi'],
  includeAny: [['ddr4']],
  excludeTokens: ['ddr5'],
};

test('aceita as Maxsun Terminator D4 e separa a versão WiFi', () => {
  const base = 'Placa Mãe MAXSUN Terminator B760M D4 V2, Chipset B760, Intel LGA 1700, m-ATX, DDR4';
  assert.equal(titleMatchesBoard(base, TERM_V2), true);
  assert.equal(titleMatchesBoard(base, TERM_WIFI_V2), false);
  const wifi = 'Placa Mãe Maxsun Terminator B760M D4 WiFi V2, Chipset B760, Intel LGA 1700, mATX, DDR4';
  assert.equal(titleMatchesBoard(wifi, TERM_WIFI_V2), true);
  assert.equal(titleMatchesBoard(wifi, TERM_V2), false);
  assert.equal(
    titleMatchesBoard('Placa Mãe Maxsun Challenger B760M-H, Chipset B760, Intel LGA 1700, mATX, DDR4', TERM_V2),
    false,
  );
});

test('classifica placa nova B760 DDR4 fora do catálogo com regra que casa o título', () => {
  const title = 'Placa Mãe ASRock B760M Pro RS/D4, Intel LGA 1700, DDR4';
  const found = classifyDiscoveryTitle(title);
  assert.ok(found);
  assert.equal(found.fabricante, 'ASRock');
  assert.equal(found.evidence, 'provavel-chipset');
  assert.deepEqual(found.board.matchSequence, ['b760m', 'pro', 'rs']);
  assert.equal(titleMatchesBoard(title, found.board), true);
  assert.equal(found.board.excludeTokens.includes('ddr5'), true);
  assert.equal(found.nome, 'ASRock B760M PRO RS D4');
});

test('descoberta rejeita famílias de 2 slots já conferidas mesmo sem declaração no título', () => {
  assert.equal(classifyDiscoveryTitle('Placa Mãe ASUS B760m AYW WiFi D4 LGA 1700 DDR4'), null);
  assert.equal(classifyDiscoveryTitle('Placa Mãe ASUS Prime B760m K D4 LGA 1700 DDR4'), null);
  assert.equal(classifyDiscoveryTitle('Placa Mãe Maxsun Challenger B760M H DDR4 LGA 1700'), null);
});

test('título com 4 slots declarados ganha evidência forte', () => {
  const found = classifyDiscoveryTitle('Placa Mãe Gigabyte B760m Gaming Plus Wi-fi Ddr4 LGA 1700 4 Slots');
  assert.ok(found);
  assert.equal(found.evidence, 'titulo-4-slots');
});

test('descoberta rejeita DDR5, H610 e 2 slots explícito', () => {
  assert.equal(classifyDiscoveryTitle('Placa Mãe Asus PRIME B760M-A WIFI II, Intel LGA 1700, mATX, DDR5'), null);
  assert.equal(classifyDiscoveryTitle('Placa Mãe ASUS Prime H610M-A D4, Intel LGA 1700, DDR4'), null);
  assert.equal(classifyDiscoveryTitle('Placa Mãe Asus B760m-ayw Wifi D4 LGA 1700 2xDDR4'), null);
  assert.equal(classifyDiscoveryTitle('Placa Mãe Gigabyte B760m Gaming Ac Ddr4 Wifi 2 Slots'), null);
});

test('descoberta rejeita título só com chipset sem modelo', () => {
  assert.equal(classifyDiscoveryTitle('Placa Mãe MSI B760M DDR4'), null);
});

test('descoberta aceita série antes do chipset, como a Terminator', () => {
  const title = 'Placa Mãe MAXSUN Terminator B760M D4 V2, Chipset B760, Intel LGA 1700, m-ATX, DDR4';
  const found = classifyDiscoveryTitle(title);
  assert.ok(found);
  assert.deepEqual(found.board.matchSequence, ['terminator', 'b760m']);
  assert.equal(titleMatchesBoard(title, found.board), true);
});

test('slotEvidence lê 4 slots, 2 slots e ausência em texto de página', () => {
  assert.equal(slotEvidence('Memória: 4 x DIMM DDR4, até 128 GB'), '4');
  assert.equal(slotEvidence('Placa com 4 slots de memória'), '4');
  assert.equal(slotEvidence('Memória: 2 x DIMM DDR4'), '2');
  assert.equal(slotEvidence('produto em estoque'), null);
});

test('aceita a MSI PRO B760M-P DDR4 e rejeita a gêmea DDR5', () => {
  assert.equal(
    titleMatchesBoard('Placa Mãe Msi Pro B760m-p Ddr4 Socket LGA 1700 4x Ddr4', MSI_P),
    true,
  );
  assert.equal(titleMatchesBoard('Placa-Mãe MSI PRO B760M-P, Intel, LGA 1700, Micro-ATX, DDR5', MSI_P), false);
});
