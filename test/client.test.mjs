import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const clientPath = join(here, '..', 'client.js');

test('cliente registra painel na barra lateral e página principal', () => {
  const code = readFileSync(clientPath, 'utf8');
  assert.match(code, /sidebar\.panellist/);
  assert.match(code, /'main'/);
  assert.match(code, /placas-preco/);
});

test('cliente não busca preço direto em loja nem no Mercado Livre', () => {
  const code = readFileSync(clientPath, 'utf8');
  assert.doesNotMatch(code, /api\.mercadolibre\.com/);
  assert.doesNotMatch(code, /kabum\.com\.br\/busca/);
});

test('cliente declara inject de slots e locale', () => {
  const code = readFileSync(clientPath, 'utf8');
  assert.match(code, /inject:\s*\[\s*'slots',\s*'locale'\s*\]/);
});

test('raiz do painel rola por dentro quando o conteúdo passa da altura', () => {
  const code = readFileSync(clientPath, 'utf8');
  assert.match(code, /overflowY:\s*'auto'/);
  assert.match(code, /height:\s*'100%'/);
});

test('cliente conecta Mercado Livre só pelas rotas do host e pelo link de autorização', () => {
  const code = readFileSync(clientPath, 'utf8');
  assert.match(code, /\/mercadolivre\/status/);
  assert.match(code, /auth\.mercadolivre\.com\.br\/oauth/);
  assert.doesNotMatch(code, /api\.mercadolibre\.com/);
});

test('cliente tem sintaxe válida para o ModuleLoader', () => {
  const code = readFileSync(clientPath, 'utf8');
  assert.doesNotThrow(() => new Script(code));
});
