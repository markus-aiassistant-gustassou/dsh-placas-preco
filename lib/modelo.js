/**
 * Nome de placa e preço em texto brasileiro.
 *
 * Os títulos das lojas variam em caixa, acento e hífen: "B760M-A",
 * "B760m A" e "B760M-A WIFI II" precisam ser comparados por tokens
 * inteiros, nunca por substring. É isso que separa a Prime B760M-A D4
 * do modelo AYW de 2 slots ("b760m" seguido de "ayw", não de "a") e da
 * gêmea DDR5, que carrega o token "ddr5" no título.
 *
 * @module dsh-placas-preco/modelo
 */

/**
 * Converte um valor em reais para centavos inteiros.
 * Aceita o formato brasileiro com ponto de milhar e vírgula decimal,
 * com ou sem o símbolo R$. Valor decimal vindo de API numérica também
 * é aceito. Texto sem número devolve null.
 * @param {unknown} value
 * @returns {number|null}
 */
export function brlToCentavos(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? Math.round(value * 100) : null;
  }
  if (typeof value !== 'string') return null;
  const match = value.replace(/ /g, ' ').match(/(\d{1,3}(?:\.\d{3})+|\d+),(\d{2})/);
  if (!match) return null;
  const reais = Number(match[1].replace(/\./g, ''));
  const centavos = Number(match[2]);
  if (!Number.isFinite(reais) || !Number.isFinite(centavos)) return null;
  return reais * 100 + centavos;
}

/**
 * Texto normalizado para comparação: sem acento, minúsculas e a
 * grafia "wi-fi" junto como "wifi".
 * @param {unknown} value
 * @returns {string}
 */
export function normalizeText(value) {
  if (typeof value !== 'string') return '';
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/wi\s*-\s*fi/g, 'wifi')
    .replace(/\bwi\s+fi\b/g, 'wifi');
}

/**
 * Tokens alfanuméricos do título, na ordem em que aparecem.
 * @param {unknown} value
 * @returns {string[]}
 */
export function tokensOf(value) {
  return normalizeText(value).match(/[a-z0-9]+/g) ?? [];
}

/**
 * @param {string[]} tokens
 * @param {string[]} sequence
 */
function hasSequence(tokens, sequence) {
  if (sequence.length === 0 || sequence.length > tokens.length) return false;
  for (let i = 0; i + sequence.length <= tokens.length; i += 1) {
    let ok = true;
    for (let j = 0; j < sequence.length; j += 1) {
      if (tokens[i + j] !== sequence[j]) {
        ok = false;
        break;
      }
    }
    if (ok) return true;
  }
  return false;
}

/**
 * O título pertence à placa do catálogo? Exige a sequência de tokens
 * do modelo, um dos grupos obrigatórios e nenhum token excluído.
 * @param {unknown} title
 * @param {{ matchSequence: string[], includeAny?: string[][], excludeTokens?: string[] }} board
 * @returns {boolean}
 */
export function titleMatchesBoard(title, board) {
  if (typeof title !== 'string' || title.trim() === '' || !board) return false;
  const tokens = tokensOf(title);
  if (!hasSequence(tokens, board.matchSequence ?? [])) return false;
  const exclude = board.excludeTokens ?? [];
  if (exclude.some((token) => tokens.includes(token))) return false;
  const groups = board.includeAny ?? [];
  if (groups.length === 0) return true;
  return groups.some((group) => group.every((token) => tokens.includes(token)));
}

const CHIPSET_TOKEN_RE = /^(b660|b760|h670|z690|z790)(m|a)?$/;

const SLOT_POSITIVE = [
  /\b4\s*(?:x\s*)?(?:dimm|slots?)\b/,
  /\b4x\s*ddr4\b/,
  /\(\s*4\s*x\s*\d+\s*gb\s*\)/,
  /\b128\s*gb\b[^.]{0,40}\b4\s*x\b/,
];
const SLOT_NEGATIVE = [
  /\b2\s*(?:x\s*)?(?:dimm|slots?)\b/,
  /\b2x\s*ddr4\b/,
];

/**
 * Prova de quantidade de slots num texto de título ou de página do produto.
 * Vale `4` para quatro slots, `2` para dois slots e `null` sem prova.
 * @param {unknown} text
 * @returns {'4'|'2'|null}
 */
export function slotEvidence(text) {
  if (typeof text !== 'string' || text.trim() === '') return null;
  const clean = normalizeText(text).replace(/\s+/g, ' ');
  if (SLOT_POSITIVE.some((pattern) => pattern.test(clean))) return '4';
  if (SLOT_NEGATIVE.some((pattern) => pattern.test(clean))) return '2';
  return null;
}

/**
 * O título menciona algum chipset LGA 1700 aceito na descoberta?
 * @param {unknown} title
 * @returns {boolean}
 */
export function hasAcceptedChipset(title) {
  return tokensOf(title).some((token) => CHIPSET_TOKEN_RE.test(token));
}

const DISCOVERY_BRANDS = {
  asus: 'ASUS',
  gigabyte: 'Gigabyte',
  msi: 'MSI',
  asrock: 'ASRock',
  maxsun: 'Maxsun',
  biostar: 'Biostar',
  colorful: 'Colorful',
};

const DISCOVERY_STOP_TOKENS = new Set([
  'ddr4', 'd4', 'ddr5', 'lga', '1700', 'intel', 'socket', 'chipset',
  'matx', 'atx', 'itx', 'mini', 'placa', 'mae', 'memoria', 'ram',
]);

/**
 * Classifica um título de anúncio como candidata a placa nova LGA 1700 DDR4.
 * A regra sintetizada volta no mesmo formato de placa do catálogo.
 * @param {unknown} title
 * @returns {{ key: string, nome: string, fabricante: string, chipset: string, evidence: string, board: object }|null}
 */
export function classifyDiscoveryTitle(title) {
  if (typeof title !== 'string' || title.trim() === '') return null;
  const tokens = tokensOf(title);
  const chipsetIndex = tokens.findIndex((token) => CHIPSET_TOKEN_RE.test(token));
  if (chipsetIndex < 0) return null;
  if (tokens.includes('ddr5')) return null;
  const hasDdr4 = tokens.includes('ddr4');
  const hasD4 = tokens.includes('d4');
  if (!hasDdr4 && !hasD4) return null;
  const slots = slotEvidence(title);
  if (slots === '2') return null;
  // Famílias de 2 slots já conferidas na sondagem do repositório, mesmo
  // quando o anúncio não declara a quantidade de slots no título.
  if (tokens.includes('ayw') || tokens.includes('challenger')) return null;

  const brandIndex = tokens.findIndex((token) => DISCOVERY_BRANDS[token] !== undefined);
  if (brandIndex < 0) return null;
  const brandToken = tokens[brandIndex];
  const fabricante = DISCOVERY_BRANDS[brandToken];

  let start = chipsetIndex;
  while (start - 1 > brandIndex && chipsetIndex - start < 3) {
    const previous = tokens[start - 1];
    if (previous.length < 2 || DISCOVERY_STOP_TOKENS.has(previous) || /^\d+$/.test(previous)) break;
    start -= 1;
  }

  let end = chipsetIndex + 1;
  while (end < tokens.length && end - chipsetIndex - 1 < 4 && !DISCOVERY_STOP_TOKENS.has(tokens[end])) {
    end += 1;
  }

  const core = tokens.slice(start, end);
  if (core.length < 2) return null;
  const chipsetCoreIndex = core.indexOf(tokens[chipsetIndex]);
  if (core.includes('prime') && core[chipsetCoreIndex + 1] === 'k') return null;

  const memorySuffix = hasD4 ? 'D4' : 'DDR4';
  const displayCore = core.map((token) => {
    if (token === 'wifi') return 'WiFi';
    if (token.length <= 3 || /\d/.test(token)) return token.toUpperCase();
    return token.charAt(0).toUpperCase() + token.slice(1);
  });
  const nome = `${fabricante} ${displayCore.join(' ')} ${memorySuffix}`;
  const id = [brandToken, ...core, memorySuffix.toLowerCase()].join('-');
  const board = {
    id,
    nome,
    fabricante,
    searchTerm: `${core.join(' ').toUpperCase()} ${memorySuffix}`,
    matchSequence: core,
    includeAny: [['ddr4'], ['d4']],
    excludeTokens: ['ddr5'],
  };

  return {
    key: `${brandToken}:${core.join('-')}`,
    nome,
    fabricante,
    chipset: tokens[chipsetIndex],
    evidence: slots === '4' ? 'titulo-4-slots' : 'provavel-chipset',
    board,
  };
}
