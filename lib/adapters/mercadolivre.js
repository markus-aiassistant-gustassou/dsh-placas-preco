/**
 * Mercado Livre na primeira versão: fonte bloqueada explícita.
 *
 * Teste de 20 de dezembro de 2026: a API pública de busca respondeu
 * 403 sem credencial de aplicativo, e a listagem parou na tela de
 * login mesmo no navegador real. A entrada nesta fonte, na segunda
 * versão, será pela API oficial com aplicativo de desenvolvedor
 * registrado pelo usuário. Nenhuma tentativa de login com a conta
 * dele é feita aqui.
 *
 * @module dsh-placas-preco/adapters/mercadolivre
 */

/** Motivo gravado no estado da fonte. */
export const MERCADOLIVRE_REASON = 'api-v2';

/**
 * @param {string} collectedAt
 * @returns {{ status: string, reason: string, collectedAt: string }}
 */
export function blockedStatus(collectedAt) {
  return { status: 'blocked', reason: MERCADOLIVRE_REASON, collectedAt };
}

export default { blockedStatus, MERCADOLIVRE_REASON };
