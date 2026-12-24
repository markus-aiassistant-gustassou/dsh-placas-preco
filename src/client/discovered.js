/**
 * Seção de placas candidatas encontradas pela descoberta automática.
 * Cada linha mostra a melhor oferta vista, o nível de evidência dos
 * 4 slots e as ações de adicionar ao painel ou ignorar.
 * @module dsh-placas-preco/client/discovered
 */

import React from 'react';
import { Button } from '@deepseek-ai/dsh-client-ui-primitives/client';

import { formatBRL } from './api.js';
import { t } from './i18n.js';

const h = React.createElement;

const EVIDENCE_KEYS = {
  'titulo-4-slots': 'evidenceTitle4',
  'pagina-4-slots': 'evidencePage4',
};

/**
 * Desenha a seção de placas novas encontradas com ações de adicionar e ignorar.
 * @param {object} props
 * @returns {object|null}
 */
export function DiscoveredSection(props) {
  const candidates = props?.candidates ?? [];
  if (candidates.length === 0) return null;
  const storesById = props.storesById ?? new Map();
  const busy = Boolean(props.busy);

  const rows = candidates.map((candidate, index) => {
    const store = storesById.get(candidate.storeId);
    const price = candidate.pixCentavos ?? candidate.cardCentavos;
    const evidenceKey = EVIDENCE_KEYS[candidate.evidence] ?? 'evidenceProbable';
    return h('div', {
      key: candidate.key,
      style: {
        display: 'flex',
        justifyContent: 'space-between',
        gap: 8,
        flexWrap: 'wrap',
        padding: '8px 0',
        borderTop: index > 0 ? '1px solid var(--dsw-alias-border-l1)' : undefined,
      },
    },
      h('div', null,
        h('div', { style: { fontSize: 13, fontWeight: 600 } }, candidate.nome),
        h('div', { style: { fontSize: 12, color: 'var(--dsw-alias-label-secondary)', marginTop: 2 } },
          `${store ? store.nome : candidate.storeId} · ${formatBRL(price)}`),
        h('div', { style: { fontSize: 12, color: 'var(--dsw-alias-label-secondary)' } }, t(evidenceKey)),
        candidate.url
          ? h('a', { href: candidate.url, target: '_blank', rel: 'noreferrer', style: { fontSize: 12 } }, t('viewOffer'))
          : null,
      ),
      h('div', { style: { display: 'flex', gap: 8, alignItems: 'flex-start' } },
        h(Button, { onClick: () => props.onAdd(candidate.key), disabled: busy }, t('addBoard')),
        h(Button, { variant: 'ghost', onClick: () => props.onDismiss(candidate.key), disabled: busy }, t('ignoreBoard')),
      ),
    );
  });

  return h('section', { key: 'discovered', style: { marginTop: 14, marginBottom: 12 } },
    h('h2', { style: { fontSize: 14, margin: '0 0 4px' } }, t('discoveredTitle')),
    h('p', { style: { margin: '0 0 6px', color: 'var(--dsw-alias-label-secondary)', fontSize: 12 } }, t('discoveredHint')),
    rows,
  );
}

export default DiscoveredSection;
