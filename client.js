/**
 * Painel de preços de placas LGA 1700 com 4 slots DDR4.
 *
 * A página lista as placas do catálogo com o menor preço da última
 * coleta, o preço alvo, o menor preço já visto e o estado de cada
 * loja. Toda leitura e escrita passa pelas rotas do host em
 * `/placas-preco`; o navegador nunca busca preço direto na loja.
 *
 * @module dsh-placas-preco/client
 */

window.__ModuleLoader__.load({
  id: 'dsh-placas-preco',
  factory(require) {
    const React = require('react');
    const {
      Button,
      Tooltip,
      Switch,
      Checkbox,
      Input,
      IconSettingsOutlineRegular,
      IconRefreshOutlineRegular,
    } = require('@deepseek-ai/dsh-client-ui-primitives/client');
    const h = React.createElement;
    const { useCallback, useEffect, useMemo, useState } = React;

    const NS = 'placas-preco';
    const PANEL_ID = 'placas-preco';
    const PACKAGE_NAME = 'dsh-placas-preco';
    const RefreshIcon = IconRefreshOutlineRegular || IconSettingsOutlineRegular;

    let translate = (key) => key;

    const en = {
      panel: 'Motherboard prices',
      title: 'Motherboard prices',
      subtitle: 'LGA 1700 boards with 4 DDR4 slots: lowest price by store, target price and history.',
      refresh: 'Refresh prices',
      refreshing: 'Refreshing…',
      collectingHint: 'Collecting prices. Stores that need the browser take longer.',
      loading: 'Loading…',
      loadError: 'Could not load the panel.',
      retry: 'Try again',
      searchPlaceholder: 'Search a board by name',
      pixPrice: 'Pix price',
      cardPrice: 'Card price',
      lowestSeen: 'Lowest seen',
      lastRun: 'Last check',
      noOffer: 'No offer in the last check',
      noRunYet: 'No check yet. Press refresh to collect prices.',
      viewOffer: 'View offer',
      viaBrowser: 'via browser',
      viaDirect: 'direct',
      targetLabel: 'Target price (BRL)',
      targetPlaceholder: 'e.g. 900,00',
      save: 'Save',
      clearTarget: 'Clear',
      belowTarget: 'Below target',
      storeStates: 'Store status',
      statusOk: 'Prices collected',
      statusBlocked: 'Blocked',
      statusError: 'Error',
      statusEmpty: 'No offer',
      blockedApiV2: 'Connect your developer app in the settings gear to enable this store.',
      openSettings: 'Open plugin settings',
      settingsUnavailable: 'Plugin settings are unavailable right now.',
      settingsTitle: 'Motherboard prices settings',
      settingsSubtitle: 'Timeouts, browser path and active stores for price collection.',
      timeoutDirect: 'Direct read timeout (seconds)',
      timeoutBrowser: 'Browser read timeout (seconds)',
      chromiumPath: 'Chromium path',
      chromiumHint: 'Leave empty to use the Chromium found in the Playwright cache.',
      allowBrowser: 'Allow browser fallback',
      allowBrowserHint: 'When a store blocks direct reading, open the page in Chromium.',
      activeStores: 'Active stores',
      saveSettings: 'Save settings',
      settingsSaved: 'Settings saved.',
      invalidTarget: 'Enter a value like 900,00 or clear the field.',
      viaApi: 'via API',
      mlTitle: 'Mercado Livre via official API',
      mlIntro: 'Optional. Without this, Mercado Livre stays blocked. Never type your Mercado Livre password here.',
      mlRedirectLabel: 'App redirect URL (paste exactly this in the developer portal)',
      mlClientId: 'Application ID (Client ID)',
      mlClientSecret: 'Application secret (Client Secret)',
      mlSaveApp: 'Save app credentials',
      mlAuthorize: 'Authorize on Mercado Livre',
      mlCodeLabel: 'Authorization code',
      mlCodePlaceholder: 'Paste the code from the address bar after authorizing',
      mlExchange: 'Exchange code for token',
      mlConnected: 'Mercado Livre connected',
      mlNotConnected: 'Mercado Livre not connected yet',
      mlHowCode: 'After authorizing, the browser fails to open the redirect address: that is normal. Copy the code= value from the address bar and paste it above. The code works for a few minutes and only once.',
      mlSecretsNote: 'ID and secret stay in the DSH credential vault. They never come back to this screen.',
      mlSavedApp: 'App credentials saved.',
    };

    const pt = {
      panel: 'Preços de placas',
      title: 'Preços de placas',
      subtitle: 'Placas LGA 1700 com 4 slots DDR4: menor preço por loja, preço alvo e histórico.',
      refresh: 'Atualizar preços',
      refreshing: 'Atualizando…',
      collectingHint: 'Coletando preços. Lojas que precisam do navegador demoram mais.',
      loading: 'Carregando…',
      loadError: 'Não foi possível carregar o painel.',
      retry: 'Tentar de novo',
      searchPlaceholder: 'Buscar placa pelo nome',
      pixPrice: 'Preço no Pix',
      cardPrice: 'Preço no cartão',
      lowestSeen: 'Menor preço já visto',
      lastRun: 'Última coleta',
      noOffer: 'Sem oferta na última coleta',
      noRunYet: 'Nenhuma coleta ainda. Aperte atualizar para buscar os preços.',
      viewOffer: 'Ver oferta',
      viaBrowser: 'via navegador',
      viaDirect: 'leitura direta',
      targetLabel: 'Preço alvo (R$)',
      targetPlaceholder: 'ex.: 900,00',
      save: 'Salvar',
      clearTarget: 'Limpar',
      belowTarget: 'Abaixo do alvo',
      storeStates: 'Estado das lojas',
      statusOk: 'Preços coletados',
      statusBlocked: 'Bloqueada',
      statusError: 'Erro',
      statusEmpty: 'Sem oferta',
      blockedApiV2: 'Conecte seu aplicativo de desenvolvedor na engrenagem de configurações para liberar esta loja.',
      openSettings: 'Abrir configurações do plugin',
      settingsUnavailable: 'As configurações do plugin não estão disponíveis agora.',
      settingsTitle: 'Configurações de preços de placas',
      settingsSubtitle: 'Tempos limite, caminho do navegador e lojas ativas da coleta.',
      timeoutDirect: 'Tempo limite da leitura direta (segundos)',
      timeoutBrowser: 'Tempo limite da leitura pelo navegador (segundos)',
      chromiumPath: 'Caminho do Chromium',
      chromiumHint: 'Deixe vazio para usar o Chromium encontrado no cache do Playwright.',
      allowBrowser: 'Permitir fallback pelo navegador',
      allowBrowserHint: 'Quando a loja bloquear a leitura direta, abrir a página no Chromium.',
      activeStores: 'Lojas ativas',
      saveSettings: 'Salvar configurações',
      settingsSaved: 'Configurações salvas.',
      invalidTarget: 'Digite um valor como 900,00 ou limpe o campo.',
      viaApi: 'via API',
      mlTitle: 'Mercado Livre pela API oficial',
      mlIntro: 'Opcional. Sem isto, o Mercado Livre fica bloqueado. Nunca digite sua senha do Mercado Livre aqui.',
      mlRedirectLabel: 'URL de retorno do aplicativo (cole exatamente isto no portal do desenvolvedor)',
      mlClientId: 'Código do aplicativo (Client ID)',
      mlClientSecret: 'Segredo do aplicativo (Client Secret)',
      mlSaveApp: 'Salvar credenciais do aplicativo',
      mlAuthorize: 'Autorizar no Mercado Livre',
      mlCodeLabel: 'Código de autorização',
      mlCodePlaceholder: 'Cole aqui o código que veio no endereço após autorizar',
      mlExchange: 'Trocar código por token',
      mlConnected: 'Mercado Livre conectado',
      mlNotConnected: 'Mercado Livre ainda não conectado',
      mlHowCode: 'Depois de autorizar, o navegador tenta abrir o endereço de retorno e falha: é normal. Copie o valor de code= que aparece no endereço e cole no campo acima. O código vale por poucos minutos e uma vez só.',
      mlSecretsNote: 'Código e segredo ficam no cofre de credenciais do DSH. Eles nunca voltam para esta tela.',
      mlSavedApp: 'Credenciais do aplicativo salvas.',
    };

    const es = {
      panel: 'Precios de placas',
      title: 'Precios de placas',
      subtitle: 'Placas LGA 1700 con 4 ranuras DDR4: precio más bajo por tienda, precio objetivo e historial.',
      refresh: 'Actualizar precios',
      refreshing: 'Actualizando…',
      collectingHint: 'Recopilando precios. Las tiendas que necesitan el navegador tardan más.',
      loading: 'Cargando…',
      loadError: 'No se pudo cargar el panel.',
      retry: 'Intentar de nuevo',
      searchPlaceholder: 'Buscar una placa por nombre',
      pixPrice: 'Precio con Pix',
      cardPrice: 'Precio con tarjeta',
      lowestSeen: 'Precio más bajo visto',
      lastRun: 'Última revisión',
      noOffer: 'Sin oferta en la última revisión',
      noRunYet: 'Aún no hay revisión. Pulsa actualizar para recopilar precios.',
      viewOffer: 'Ver oferta',
      viaBrowser: 'vía navegador',
      viaDirect: 'lectura directa',
      targetLabel: 'Precio objetivo (BRL)',
      targetPlaceholder: 'ej.: 900,00',
      save: 'Guardar',
      clearTarget: 'Borrar',
      belowTarget: 'Por debajo del objetivo',
      storeStates: 'Estado de las tiendas',
      statusOk: 'Precios recopilados',
      statusBlocked: 'Bloqueada',
      statusError: 'Error',
      statusEmpty: 'Sin oferta',
      blockedApiV2: 'Conecta tu aplicación de desarrollador en los ajustes para habilitar esta tienda.',
      openSettings: 'Abrir ajustes del complemento',
      settingsUnavailable: 'Los ajustes del complemento no están disponibles ahora.',
      settingsTitle: 'Ajustes de precios de placas',
      settingsSubtitle: 'Tiempos límite, ruta del navegador y tiendas activas de la recopilación.',
      timeoutDirect: 'Tiempo límite de lectura directa (segundos)',
      timeoutBrowser: 'Tiempo límite de lectura por navegador (segundos)',
      chromiumPath: 'Ruta de Chromium',
      chromiumHint: 'Déjalo vacío para usar el Chromium encontrado en la caché de Playwright.',
      allowBrowser: 'Permitir respaldo por navegador',
      allowBrowserHint: 'Cuando una tienda bloquee la lectura directa, abrir la página en Chromium.',
      activeStores: 'Tiendas activas',
      saveSettings: 'Guardar ajustes',
      settingsSaved: 'Ajustes guardados.',
      invalidTarget: 'Escribe un valor como 900,00 o borra el campo.',
      viaApi: 'vía API',
      mlTitle: 'Mercado Libre por API oficial',
      mlIntro: 'Opcional. Sin esto, Mercado Libre permanece bloqueada. Nunca escribas tu contraseña de Mercado Libre aquí.',
      mlRedirectLabel: 'URL de retorno de la aplicación (pega exactamente esto en el portal de desarrolladores)',
      mlClientId: 'Código de la aplicación (Client ID)',
      mlClientSecret: 'Secreto de la aplicación (Client Secret)',
      mlSaveApp: 'Guardar credenciales de la aplicación',
      mlAuthorize: 'Autorizar en Mercado Libre',
      mlCodeLabel: 'Código de autorización',
      mlCodePlaceholder: 'Pega aquí el código de la barra de direcciones tras autorizar',
      mlExchange: 'Cambiar código por token',
      mlConnected: 'Mercado Libre conectado',
      mlNotConnected: 'Mercado Libre aún no conectado',
      mlHowCode: 'Después de autorizar, el navegador intentará abrir la dirección de retorno y fallará: es normal. Copia el valor de code= de la barra de direcciones y pégalo arriba. El código vale por pocos minutos y una sola vez.',
      mlSecretsNote: 'Código y secreto quedan en la bóveda de credenciales de DSH. Nunca vuelven a esta pantalla.',
      mlSavedApp: 'Credenciales de la aplicación guardadas.',
    };

    const zh = {
      panel: '主板价格',
      title: '主板价格',
      subtitle: '拥有 4 个 DDR4 插槽的 LGA 1700 主板：各商店最低价、目标价与历史记录。',
      refresh: '刷新价格',
      refreshing: '正在刷新…',
      collectingHint: '正在收集价格。需要使用浏览器的商店会更慢。',
      loading: '加载中…',
      loadError: '无法加载面板。',
      retry: '重试',
      searchPlaceholder: '按名称搜索主板',
      pixPrice: 'Pix 价格',
      cardPrice: '银行卡价格',
      lowestSeen: '见过的最低价',
      lastRun: '上次检查',
      noOffer: '上次检查无报价',
      noRunYet: '尚未检查。点击刷新收集价格。',
      viewOffer: '查看报价',
      viaBrowser: '经浏览器',
      viaDirect: '直接读取',
      targetLabel: '目标价（BRL）',
      targetPlaceholder: '例如 900,00',
      save: '保存',
      clearTarget: '清除',
      belowTarget: '低于目标价',
      storeStates: '商店状态',
      statusOk: '已收集价格',
      statusBlocked: '已屏蔽',
      statusError: '错误',
      statusEmpty: '无报价',
      blockedApiV2: '在设置齿轮中连接开发者应用以启用此商店。',
      openSettings: '打开插件设置',
      settingsUnavailable: '插件设置目前不可用。',
      settingsTitle: '主板价格设置',
      settingsSubtitle: '收集超时、浏览器路径与启用的商店。',
      timeoutDirect: '直接读取超时（秒）',
      timeoutBrowser: '浏览器读取超时（秒）',
      chromiumPath: 'Chromium 路径',
      chromiumHint: '留空则使用 Playwright 缓存中找到的 Chromium。',
      allowBrowser: '允许浏览器回退',
      allowBrowserHint: '当商店屏蔽直接读取时，在 Chromium 中打开页面。',
      activeStores: '启用的商店',
      saveSettings: '保存设置',
      settingsSaved: '设置已保存。',
      invalidTarget: '请输入类似 900,00 的值，或清空该字段。',
      viaApi: '经 API',
      mlTitle: 'Mercado Livre 官方 API',
      mlIntro: '可选。没有此项，Mercado Livre 将保持屏蔽。切勿在此输入你的 Mercado Livre 密码。',
      mlRedirectLabel: '应用回跳 URL（在开发者门户中原样粘贴）',
      mlClientId: '应用 ID (Client ID)',
      mlClientSecret: '应用密钥 (Client Secret)',
      mlSaveApp: '保存应用凭据',
      mlAuthorize: '在 Mercado Livre 授权',
      mlCodeLabel: '授权码',
      mlCodePlaceholder: '在此粘贴授权后地址栏中的代码',
      mlExchange: '用授权码换取令牌',
      mlConnected: 'Mercado Livre 已连接',
      mlNotConnected: 'Mercado Livre 尚未连接',
      mlHowCode: '授权后浏览器会尝试打开回跳地址并失败：这是正常的。复制地址栏中的 code= 值并粘贴到上方。授权码仅在几分钟内有效且只能用一次。',
      mlSecretsNote: 'ID 和密钥保存在 DSH 凭据库中，永不返回此界面。',
      mlSavedApp: '应用凭据已保存。',
    };

    function t(key) {
      return translate(key);
    }

    /** @param {string} path */
    function endpoint(path) {
      return new URL(`placas-preco${path}`, document.baseURI).toString();
    }

    /**
     * @param {string} path
     * @param {{ method?: string, body?: object }} [options]
     */
    async function api(path, options = {}) {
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

    /** @param {number|null|undefined} cents */
    function formatBRL(cents) {
      if (cents === null || cents === undefined) return '';
      return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cents / 100);
    }

    /** @param {number} cents @returns {string} */
    function centsToInput(cents) {
      return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(cents / 100);
    }

    /**
     * Converte o texto digitado em centavos. Vazio limpa o alvo.
     * @param {string} value
     * @returns {number|null|undefined} undefined quando o texto é inválido
     */
    function inputToCents(value) {
      const clean = String(value).replace(/R\$\s?/g, '').replace(/ /g, ' ').trim();
      if (clean === '') return null;
      const match = clean.match(/^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?$/);
      if (!match) return undefined;
      const reais = Number(match[1].replace(/\./g, ''));
      const cents = Number((match[2] ?? '00').padEnd(2, '0'));
      return reais * 100 + cents;
    }

    /**
     * @param {unknown} event
     * @returns {string}
     */
    function inputValue(event) {
      if (typeof event === 'string') return event;
      return event?.target?.value ?? '';
    }

    /** Rota de configurações do pacote, sem lançar quando indisponível. */
    function openSettings(ctx) {
      try {
        const navigation = ctx && typeof ctx.get === 'function' ? ctx.get('pluginNavigation') : undefined;
        if (!navigation || typeof navigation.openBundle !== 'function') return false;
        if (navigation.openBundle(PACKAGE_NAME) === false) return false;
        const started = Date.now();
        const step = () => {
          const root = document.querySelector('[data-plugin-settings]');
          if (root) {
            root.scrollIntoView({ behavior: 'smooth', block: 'start' });
            return;
          }
          if (Date.now() - started < 3000) setTimeout(step, 150);
        };
        setTimeout(step, 200);
        return true;
      } catch {
        return false;
      }
    }

    function PanelIcon() {
      return h(
        'svg',
        { viewBox: '0 0 64 64', width: 22, height: 22, 'aria-hidden': true, style: { display: 'block' } },
        h('rect', { x: 6, y: 10, width: 52, height: 44, rx: 4, fill: 'none', stroke: 'currentColor', strokeWidth: 3 }),
        h('rect', { x: 14, y: 18, width: 18, height: 12, fill: 'none', stroke: 'currentColor', strokeWidth: 3 }),
        h('path', { d: 'M40 18h10M14 42h36M14 48h24', stroke: 'currentColor', strokeWidth: 3, strokeLinecap: 'round' }),
      );
    }

    /**
     * @param {object} board
     * @param {object} summary dados derivados da placa
     * @param {object} actions
     */
    function BoardCard(board, summary, actions) {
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
          best.via === 'browser' ? t('viaBrowser') : t('viaDirect'),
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
              onChange: (event) => actions.onDraft(board.id, inputValue(event)),
            }),
          ),
          h(Button, { onClick: () => actions.onSave(board.id), disabled: actions.busy }, t('save')),
          target !== null
            ? h(Button, { variant: 'ghost', onClick: () => actions.onClear(board.id), disabled: actions.busy }, t('clearTarget'))
            : null,
        ),
      );
      if (msg) {
        children.push(h('div', { key: 'msg', style: { fontSize: 12, marginTop: 6, color: 'var(--dsw-alias-state-error-primary)' } }, msg));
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

    function Panel(props) {
      const appCtx = props?.appCtx;
      const [data, setData] = useState(null);
      const [error, setError] = useState('');
      const [busy, setBusy] = useState(false);
      const [query, setQuery] = useState('');
      const [drafts, setDrafts] = useState({});
      const [messages, setMessages] = useState({});
      const [settingsMsg, setSettingsMsg] = useState('');

      const load = useCallback(async () => {
        try {
          const state = await api('/state');
          setData(state);
          setError('');
          setDrafts((current) => {
            const next = { ...current };
            for (const board of state.boards ?? []) {
              if (next[board.id] === undefined) {
                const target = state.targets?.[board.id];
                next[board.id] = target ? centsToInput(target) : '';
              }
            }
            return next;
          });
        } catch (caught) {
          setError(caught?.message ?? t('loadError'));
        }
      }, []);

      useEffect(() => {
        void load();
      }, [load]);

      const refresh = useCallback(async () => {
        setBusy(true);
        try {
          await api('/refresh', { method: 'POST', body: {} });
          await load();
        } catch (caught) {
          setError(caught?.message ?? t('loadError'));
        } finally {
          setBusy(false);
        }
      }, [load]);

      const saveTarget = useCallback(async (boardId, clear) => {
        const cents = clear ? null : inputToCents(drafts[boardId] ?? '');
        if (cents === undefined) {
          setMessages((current) => ({ ...current, [boardId]: t('invalidTarget') }));
          return;
        }
        setBusy(true);
        try {
          await api('/target', { method: 'POST', body: { boardId, centavos: cents } });
          setMessages((current) => ({ ...current, [boardId]: '' }));
          setDrafts((current) => ({ ...current, [boardId]: cents === null ? '' : centsToInput(cents) }));
          await load();
        } catch (caught) {
          setMessages((current) => ({ ...current, [boardId]: caught?.message ?? t('loadError') }));
        } finally {
          setBusy(false);
        }
      }, [drafts, load]);

      const summaries = useMemo(() => {
        if (!data) return [];
        const storesById = new Map((data.stores ?? []).map((store) => [store.id, store]));
        const byBoard = new Map();
        for (const offer of data.offers ?? []) {
          const current = byBoard.get(offer.boardId);
          const price = offer.pixCentavos ?? offer.cardCentavos;
          const currentPrice = current ? current.pixCentavos ?? current.cardCentavos : null;
          if (!current || (price !== null && currentPrice !== null && price < currentPrice)) {
            byBoard.set(offer.boardId, offer);
          }
        }
        const lowestByBoard = new Map();
        for (const item of data.history ?? []) {
          const current = lowestByBoard.get(item.boardId);
          if (current === undefined || item.pixCentavos < current) lowestByBoard.set(item.boardId, item.pixCentavos);
        }
        const needle = query.trim().toLowerCase();
        return (data.boards ?? [])
          .filter((board) => needle === '' || board.nome.toLowerCase().includes(needle))
          .map((board) => {
            const best = byBoard.get(board.id) ?? null;
            return {
              board,
              best,
              target: data.targets?.[board.id] ?? null,
              draft: drafts[board.id] ?? '',
              msg: messages[board.id] ?? '',
              lowestSeen: lowestByBoard.get(board.id) ?? null,
              storesById,
              price: best ? best.pixCentavos ?? best.cardCentavos : null,
            };
          })
          .sort((a, b) => {
            if (a.price !== null && b.price !== null) return a.price - b.price;
            if (a.price !== null) return -1;
            if (b.price !== null) return 1;
            return a.board.nome.localeCompare(b.board.nome);
          });
      }, [data, drafts, messages, query]);

      const headerActions = h(
        'div',
        { style: { display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 } },
        h(Tooltip, { label: busy ? t('refreshing') : t('refresh'), side: 'bottom' },
          h(Button, {
            variant: 'ghost',
            'aria-label': busy ? t('refreshing') : t('refresh'),
            disabled: busy,
            icon: h(RefreshIcon, { size: 18 }),
            onClick: () => void refresh(),
          }),
        ),
        h(Tooltip, { label: t('openSettings'), side: 'bottom' },
          h(Button, {
            variant: 'ghost',
            'aria-label': t('openSettings'),
            'data-plugin-settings-shortcut': true,
            icon: h(IconSettingsOutlineRegular, { size: 18 }),
            onClick: () => {
              if (!openSettings(appCtx)) setSettingsMsg(t('settingsUnavailable'));
            },
          }),
        ),
      );

      const children = [
        h('div', { key: 'header', style: { display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' } },
          h('div', null,
            h('h1', { style: { fontSize: 18, margin: '0 0 4px' } }, t('title')),
            h('p', { style: { margin: 0, color: 'var(--dsw-alias-label-secondary)', fontSize: 13 } }, t('subtitle')),
          ),
          headerActions,
        ),
      ];
      if (settingsMsg) {
        children.push(h('p', { key: 'settingsmsg', role: 'status', style: { color: 'var(--dsw-alias-state-error-primary)', fontSize: 13 } }, settingsMsg));
      }
      if (busy) {
        children.push(h('p', { key: 'busy', role: 'status', style: { fontSize: 13 } }, t('collectingHint')));
      }
      if (error) {
        children.push(
          h('div', { key: 'error', role: 'alert', style: { marginTop: 10 } },
            h('span', { style: { color: 'var(--dsw-alias-state-error-primary)', fontSize: 13 } }, `${t('loadError')} ${error}`),
            h(Button, { variant: 'ghost', onClick: () => void load(), style: { marginLeft: 8 } }, t('retry')),
          ),
        );
      }
      if (!data && !error) {
        children.push(h('p', { key: 'loading', style: { marginTop: 16 } }, t('loading')));
      }
      if (data) {
        children.push(
          h('div', { key: 'search', style: { marginTop: 14, marginBottom: 12 } },
            h(Input, {
              value: query,
              placeholder: t('searchPlaceholder'),
              'aria-label': t('searchPlaceholder'),
              onChange: (event) => setQuery(inputValue(event)),
            }),
          ),
        );
        if ((data.offers ?? []).length === 0 && Object.keys(data.storeStatus ?? {}).length === 0) {
          children.push(h('p', { key: 'norun', style: { fontSize: 13 } }, t('noRunYet')));
        }
        for (const summary of summaries) {
          children.push(BoardCard(summary.board, summary, {
            busy,
            onDraft: (boardId, value) => setDrafts((current) => ({ ...current, [boardId]: value })),
            onSave: (boardId) => void saveTarget(boardId, false),
            onClear: (boardId) => void saveTarget(boardId, true),
          }));
        }
        const storeRows = (data.stores ?? []).map((store) => {
          const status = data.storeStatus?.[store.id];
          const label =
            store.id === 'mercadolivre' && status?.status === 'blocked'
              ? `${store.nome}: ${t('statusBlocked')}. ${t('blockedApiV2')}`
              : `${store.nome}: ${
                  status?.status === 'ok'
                    ? `${t('statusOk')} (${status.via === 'api' ? t('viaApi') : status.via === 'browser' ? t('viaBrowser') : t('viaDirect')})`
                    : status?.status === 'blocked'
                      ? t('statusBlocked')
                      : status?.status === 'error'
                        ? t('statusError')
                        : status?.status === 'empty'
                          ? t('statusEmpty')
                          : t('noRunYet')
                }`;
          return h('div', { key: store.id, style: { fontSize: 13, padding: '3px 0' } }, label);
        });
        children.push(
          h('section', { key: 'stores', style: { marginTop: 16 } },
            h('h2', { style: { fontSize: 14, margin: '0 0 6px' } }, t('storeStates')),
            storeRows,
          ),
        );
      }
      return h('main', {
        style: {
          padding: 16,
          color: 'var(--dsw-alias-label-primary)',
          background: 'var(--dsw-alias-bg-base)',
          height: '100%',
          maxHeight: '100%',
          overflowY: 'auto',
          boxSizing: 'border-box',
        },
      }, children);
    }

    function Field(label, hint, control) {
      return h('label', { style: { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, marginBottom: 14 } },
        h('span', { style: { fontWeight: 600 } }, label),
        control,
        hint ? h('span', { style: { color: 'var(--dsw-alias-label-secondary)', fontSize: 12 } }, hint) : null,
      );
    }

    function BundleSettings(props) {
      const [form, setForm] = useState(null);
      const [stores, setStores] = useState([]);
      const [checked, setChecked] = useState({});
      const [msg, setMsg] = useState('');
      const [error, setError] = useState('');
      const [mlStatus, setMlStatus] = useState(null);
      const [mlClientId, setMlClientId] = useState('');
      const [mlClientSecret, setMlClientSecret] = useState('');
      const [mlCode, setMlCode] = useState('');
      const [mlMsg, setMlMsg] = useState('');

      const load = useCallback(async () => {
        try {
          const config = await api('/config');
          setForm({
            timeoutDirectSegundos: config.timeoutDirectSegundos ?? 15,
            timeoutBrowserSegundos: config.timeoutBrowserSegundos ?? 60,
            chromiumPath: config.chromiumPath ?? '',
            usarNavegador: config.usarNavegador !== false,
          });
          setStores(config.stores ?? []);
          const active = Array.isArray(config.lojasAtivas) && config.lojasAtivas.length > 0 ? new Set(config.lojasAtivas) : null;
          const next = {};
          for (const store of config.stores ?? []) {
            next[store.id] = active === null ? true : active.has(store.id);
          }
          setChecked(next);
          try {
            setMlStatus(await api('/mercadolivre/status'));
          } catch {
            setMlStatus(null);
          }
          setError('');
        } catch (caught) {
          setError(caught?.message ?? t('loadError'));
        }
      }, []);

      useEffect(() => {
        void load();
      }, [load]);

      const saveMlApp = useCallback(async () => {
        try {
          await api('/mercadolivre/credentials', { method: 'POST', body: { clientId: mlClientId, clientSecret: mlClientSecret } });
          setMlClientSecret('');
          setMlMsg(t('mlSavedApp'));
          setMlStatus(await api('/mercadolivre/status'));
        } catch (caught) {
          setError(caught?.message ?? t('loadError'));
        }
      }, [mlClientId, mlClientSecret]);

      const exchangeMl = useCallback(async () => {
        try {
          await api('/mercadolivre/exchange', { method: 'POST', body: { code: mlCode } });
          setMlCode('');
          setMlStatus(await api('/mercadolivre/status'));
          setMlMsg(t('mlConnected'));
        } catch (caught) {
          setError(caught?.message ?? t('loadError'));
        }
      }, [mlCode]);

      const mlAuthUrl = mlClientId.trim() !== ''
        ? `https://auth.mercadolivre.com.br/oauth?response_type=code&client_id=${encodeURIComponent(mlClientId.trim())}&redirect_uri=${encodeURIComponent('http://127.0.0.1:9999/callback')}`
        : null;

      const save = useCallback(async () => {
        if (!form) return;
        try {
          await api('/config', {
            method: 'POST',
            body: {
              timeoutDirectSegundos: Number(form.timeoutDirectSegundos),
              timeoutBrowserSegundos: Number(form.timeoutBrowserSegundos),
              chromiumPath: form.chromiumPath,
              usarNavegador: form.usarNavegador === true,
              lojasAtivas: Object.keys(checked).filter((id) => checked[id]),
            },
          });
          setMsg(t('settingsSaved'));
          setError('');
        } catch (caught) {
          setError(caught?.message ?? t('loadError'));
        }
      }, [checked, form]);

      const children = [
        h('h2', { key: 'title', style: { fontSize: 16, margin: '0 0 4px' } }, t('settingsTitle')),
        h('p', { key: 'subtitle', style: { margin: '0 0 16px', color: 'var(--dsw-alias-label-secondary)', fontSize: 13 } }, t('settingsSubtitle')),
      ];
      if (error) {
        children.push(h('p', { key: 'error', role: 'alert', style: { color: 'var(--dsw-alias-state-error-primary)' } }, `${t('loadError')} ${error}`));
      }
      if (!form) {
        children.push(h('p', { key: 'loading' }, t('loading')));
      } else {
        children.push(
          h('div', { key: 'form' },
            Field(t('timeoutDirect'), null, h(Input, {
              value: String(form.timeoutDirectSegundos),
              onChange: (event) => setForm((current) => ({ ...current, timeoutDirectSegundos: inputValue(event) })),
            })),
            Field(t('timeoutBrowser'), null, h(Input, {
              value: String(form.timeoutBrowserSegundos),
              onChange: (event) => setForm((current) => ({ ...current, timeoutBrowserSegundos: inputValue(event) })),
            })),
            Field(t('chromiumPath'), t('chromiumHint'), h(Input, {
              value: form.chromiumPath,
              placeholder: '/root/.cache/ms-playwright/.../chrome',
              onChange: (event) => setForm((current) => ({ ...current, chromiumPath: inputValue(event) })),
            })),
            Field(t('allowBrowser'), t('allowBrowserHint'), h(Switch, {
              checked: form.usarNavegador === true,
              label: t('allowBrowser'),
              onChange: () => setForm((current) => ({ ...current, usarNavegador: current.usarNavegador !== true })),
            })),
            h('div', { key: 'stores', style: { marginBottom: 16 } },
              h('div', { style: { fontWeight: 600, fontSize: 13, marginBottom: 8 } }, t('activeStores')),
              stores.map((store) =>
                h(Checkbox, {
                  key: store.id,
                  label: store.nome,
                  checked: checked[store.id] === true,
                  onChange: () => setChecked((current) => ({ ...current, [store.id]: current[store.id] !== true })),
                }),
              ),
            ),
            h('section', { key: 'mlsection', style: { marginTop: 8, marginBottom: 16 } },
              h('h3', { style: { fontSize: 14, margin: '0 0 6px' } }, t('mlTitle')),
              h('p', { style: { margin: '0 0 8px', fontSize: 13 } }, t('mlIntro')),
              h('p', { role: 'status', style: { margin: '0 0 8px', fontSize: 13, fontWeight: 600 } },
                mlStatus?.connected ? `${t('mlConnected')}${mlStatus.userId ? `: ${mlStatus.userId}` : ''}` : t('mlNotConnected')),
              h('div', { style: { fontSize: 12, color: 'var(--dsw-alias-label-secondary)', marginBottom: 4 } }, t('mlRedirectLabel')),
              h('code', { style: { display: 'block', fontSize: 12, marginBottom: 12, wordBreak: 'break-all' } }, 'http://127.0.0.1:9999/callback'),
              Field(t('mlClientId'), null, h(Input, { value: mlClientId, onChange: (event) => setMlClientId(inputValue(event)) })),
              Field(t('mlClientSecret'), t('mlSecretsNote'), h(Input, { type: 'password', value: mlClientSecret, onChange: (event) => setMlClientSecret(inputValue(event)) })),
              h('div', { style: { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 14 } },
                h(Button, { onClick: () => void saveMlApp() }, t('mlSaveApp')),
                mlAuthUrl ? h('a', { href: mlAuthUrl, target: '_blank', rel: 'noreferrer', style: { fontSize: 13 } }, t('mlAuthorize')) : null,
              ),
              Field(t('mlCodeLabel'), t('mlHowCode'), h(Input, { value: mlCode, placeholder: t('mlCodePlaceholder'), onChange: (event) => setMlCode(inputValue(event)) })),
              h(Button, { onClick: () => void exchangeMl() }, t('mlExchange')),
              mlMsg ? h('span', { role: 'status', style: { marginLeft: 10, fontSize: 13 } }, mlMsg) : null,
            ),
            h(Button, { key: 'save', onClick: () => void save() }, t('saveSettings')),
            msg ? h('span', { key: 'msg', role: 'status', style: { marginLeft: 10, fontSize: 13 } }, msg) : null,
          ),
        );
      }
      return h('div', {
        'data-plugin-settings': true,
        style: { padding: 16, color: 'var(--dsw-alias-label-primary)', maxWidth: 640 },
      }, children);
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        translate = ctx.locale.bind(NS);
        ctx.effect(() => ctx.locale.register(NS, { en, pt, es, zh }), 'placas-preco: dicionários');
        ctx.slots.inject('sidebar.panellist', () =>
          ctx.slots.register(
            { name: 'sidebar.panellist', id: PANEL_ID, order: 30, locale: NS, label: () => t('panel') },
            PanelIcon,
          ),
        );
        ctx.slots.inject('main', () =>
          ctx.slots.register(
            { name: 'main', key: PANEL_ID, locale: NS, inject: () => ({ appCtx: ctx }) },
            Panel,
          ),
        );
        ctx.slots.inject('plugins.bundle.config', () =>
          ctx.slots.register(
            { name: 'plugins.bundle.config', key: PACKAGE_NAME, locale: NS },
            (props) => h(BundleSettings, { ...(props || {}), ctx }),
          ),
        );
      },
    };
  },
});
