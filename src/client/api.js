/**
 * Chamadas às rotas do host e formatação de valores da tela.
 * O navegador só fala com o servidor do plugin em `/placas-preco`.
 * @module dsh-placas-preco/client/api
 */

/** @param {string} path @returns {string} */
export function endpoint(path) {
  return new URL(`placas-preco${path}`, document.baseURI).toString();
}

/**
 * @param {string} path
 * @param {{ method?: string, body?: object }} [options]
 * @returns {Promise<unknown>}
 */
export async function api(path, options = {}) {
  const init = {
    method: options.method ?? 'GET',
    headers: { accept: 'application/json' },
    credentials: 'same-origin',
  };
  if (options.body !== undefined) {
    init.headers['content-type'] = 'application/json';
    init.body = JSON.stringify(options.body);
  }
  const response = await fetch(endpoint(path), init);
  let payload;
  try {
    payload = await response.json();
  } catch {
    payload = undefined;
  }
  if (!response.ok) {
    throw new Error(payload?.error?.message ?? `HTTP ${response.status}`);
  }
  return payload;
}

/** @param {number|null|undefined} cents @returns {string} */
export function formatBRL(cents) {
  if (cents === null || cents === undefined) return '';
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cents / 100);
}

/** @param {number} cents @returns {string} */
export function centsToInput(cents) {
  return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(cents / 100);
}

/**
 * Converte o texto digitado em centavos. Vazio limpa o alvo.
 * @param {string} value
 * @returns {number|null|undefined} undefined quando o texto é inválido
 */
export function inputToCents(value) {
  const clean = String(value).replace(/R\$\s?/g, '').replace(/ /g, ' ').trim();
  if (clean === '') return null;
  const match = clean.match(/^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?$/);
  if (match) {
    const reais = Number(match[1].replace(/\./g, ''));
    const cents = Number((match[2] ?? '00').padEnd(2, '0'));
    return reais * 100 + cents;
  }
  const dotDecimal = clean.match(/^(\d+)\.(\d{1,2})$/);
  if (dotDecimal) {
    return Number(dotDecimal[1]) * 100 + Number(dotDecimal[2].padEnd(2, '0'));
  }
  return undefined;
}

/**
 * @param {unknown} event
 * @returns {string}
 */
export function inputValue(event) {
  if (typeof event === 'string') return event;
  return event?.target?.value ?? '';
}
