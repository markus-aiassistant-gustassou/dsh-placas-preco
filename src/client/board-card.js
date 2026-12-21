/**
 * Cartão de uma placa: menor preço, loja da oferta, menor preço já
 * visto e campo de preço alvo com destaque quando abaixo do alvo.
 * @module dsh-placas-preco/client/board-card
 */

import React from 'react';
import { Button, Input } from '@deepseek-ai/dsh-client-ui-primitives/client';

import { formatBRL } from './api.js';
import { t } from './i18n.js';

const h = React.createElement;

/**
 * @param {object} board
 * @param {object} summary dados derivados da placa
 * @param {object} actions
 * @returns {object}
 */
export function BoardCard(board, summary, actions) {
  const { best, target, draft, msg, storesById } = summary;
  const bestStore = best ? storesById.get(best.storeId) : undefined;
  const bestPrice = best ? best.pixCentavos ?? best.cardCentavos : null;
  const below = target !== null && bestPrice !== null && bestPrice < target;
  const children = [
    h('div', { key: 'head', style: { display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'baseline' } },
      h('span', { style: { fontWeight: 600, fontSize: 15 } }, board.nome),
      below ? h('span', { style: { color: 'var(--dsw-alias-state-business-primary)', fontWeight: 700, fontSize: 12 } }, t('belowTarget')) : null,
    ),
    h('div', { key: 'make', style: { color: 'var(--dsw-alias-label-secondary)', fontSize: 12, marginTop: 2 } }, board.fabricante),
  ];
  if (best) {
    children.push(
      h('div', { key: 'price', style: { marginTop: 8 } },
        h('span', { style: { color: 'var(--dsw-alias-label-secondary)', fontSize: 12, marginRight: 8 } },
          best.pixCentavos !== null && best.pixCentavos !== undefined ? t('pixPrice') : t('cardPrice')),
        h('span', { style: { fontSize: 20, fontWeight: 700 } }, formatBRL(bestPrice)),
      ),
    );
    if (best.pixCentavos !== null && best.pixCentavos !== undefined && best.cardCentavos !== null && best.cardCentavos !== undefined && best.cardCentavos !== best.pixCentavos) {
      children.push(h('div', { key: 'card', style: { fontSize: 13, color: 'var(--dsw-alias-label-secondary)' } }, `${t('cardPrice')}: ${formatBRL(best.cardCentavos)}`));
    }
    const storeLine = [
      bestStore ? bestStore.nome : best.storeId,
      best.sellerName && best.sellerName !== (bestStore ? bestStore.nome : '') ? best.sellerName : '',
      best.via === 'browser' ? t('viaBrowser') : best.via === 'api' ? t('viaApi') : t('viaDirect'),
    ].filter(Boolean).join(' · ');
    children.push(h('div', { key: 'store', style: { fontSize: 13, marginTop: 4 } }, storeLine));
    if (best.url) {
      children.push(h('a', { key: 'link', href: best.url, target: '_blank', rel: 'noreferrer', style: { fontSize: 13 } }, t('viewOffer')));
    }
  } else {
    children.push(h('div', { key: 'empty', style: { marginTop: 8, color: 'var(--dsw-alias-label-secondary)', fontSize: 13 } }, t('noOffer')));
  }
  if (summary.lowestSeen !== null) {
    children.push(h('div', { key: 'lowest', style: { fontSize: 12, color: 'var(--dsw-alias-label-secondary)', marginTop: 6 } }, `${t('lowestSeen')}: ${formatBRL(summary.lowestSeen)}`));
  }
  children.push(
    h('div', { key: 'target', style: { display: 'flex', gap: 8, alignItems: 'end', marginTop: 10, flexWrap: 'wrap' } },
      h('label', { style: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: 'var(--dsw-alias-label-secondary)' } },
        t('targetLabel'),
        h(Input, {
          value: draft,
          placeholder: t('targetPlaceholder'),
          onChange: (event) => actions.onDraft(board.id, typeof event === 'string' ? event : event?.target?.value ?? ''),
          onKeyDown: (event) => {
            if (event?.key === 'Enter') {
              event.preventDefault?.();
              actions.onSave(board.id);
            }
          },
        }),
      ),
      h(Button, { onClick: () => actions.onSave(board.id), disabled: actions.saving }, t('save')),
      target !== null
        ? h(Button, { variant: 'ghost', onClick: () => actions.onClear(board.id), disabled: actions.saving }, t('clearTarget'))
        : null,
    ),
  );
  if (msg?.text) {
    children.push(h('div', { key: 'msg', style: { fontSize: 12, marginTop: 6, color: msg.ok ? 'var(--dsw-alias-state-business-primary)' : 'var(--dsw-alias-state-error-primary)' } }, msg.text));
  }
  return h('section', {
    key: board.id,
    style: {
      border: '1px solid var(--dsw-alias-border-l1)',
      borderRadius: 12,
      padding: 14,
      background: 'var(--dsw-alias-bg-layer-1)',
      marginBottom: 10,
    },
  }, children);
}
