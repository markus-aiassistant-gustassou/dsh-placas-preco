import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const distPath = join(here, '..', 'dist', 'client.js');
const localesPath = join(here, '..', 'src', 'client', 'locales.js');

test('bundle registra painel na barra lateral e página principal', () => {
  const code = readFileSync(distPath, 'utf8');
  assert.match(code, /sidebar\.panellist/);
  assert.match(code, /['"]main['"]/);
  assert.match(code, /placas-preco/);
});

test('cliente não busca preço direto em loja nem no Mercado Livre', () => {
  const code = readFileSync(distPath, 'utf8');
  assert.doesNotMatch(code, /api\.mercadolivre\.com/);
  assert.doesNotMatch(code, /kabum\.com\.br\/busca/);
});

test('cliente declara inject de slots e locale', () => {
  const code = readFileSync(distPath, 'utf8');
  assert.match(code, /inject\s*=\s*\[\s*['"]slots['"]\s*,\s*['"]locale['"]\s*\]/);
});

test('configurações usam abas e seletor de lojas com busca', () => {
  const code = readFileSync(distPath, 'utf8');
  assert.match(code, /SegmentedTabs/);
  assert.match(code, /placas-settings-tab-coleta/);
  assert.match(code, /data-searchable-multi-select/);
});

test('raiz do painel rola por dentro quando o conteúdo passa da altura', () => {
  const code = readFileSync(distPath, 'utf8');
  assert.match(code, /overflowY:\s*['"]auto['"]/);
  assert.match(code, /height:\s*['"]100%['"]/);
});

test('interface fica só em português', () => {
  const locales = readFileSync(localesPath, 'utf8');
  assert.match(locales, /Preços de placas/);
  assert.doesNotMatch(locales, /Motherboard prices/);
  const code = readFileSync(distPath, 'utf8');
  assert.doesNotMatch(code, /Motherboard prices/);
});

test('bundle tem sintaxe válida para o ModuleLoader', () => {
  const code = readFileSync(distPath, 'utf8');
  assert.doesNotThrow(() => new Script(code));
});
