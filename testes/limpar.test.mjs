import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { limpar, vaza, lerJsonc, OCULTO } from '../src/lib/limpar.mjs'

const J = (...p) => p.join('') // monta exemplos falsos sem parecer segredo no repositório
test('esconde pelo nome da chave', () => {
  const r = limpar({ 'x.apiKey': 'abc', 'a.token': 'abc', 'my.password': 'q', 'sqltools.connections': [{ server: 'db' }], 'remote.SSH.remotePlatform': { 'meu-servidor': 'linux' }, 'terminal.integrated.env.osx': { A: 'b' } })
  assert.ok(Object.values(r).every((v) => v === OCULTO), JSON.stringify(r))
})
test('esconde pelo conteúdo', () => {
  for (const s of [J('sk-', 'proj-abcdefgh12345678abcd'), J('gh', 'p_', 'a1'.repeat(15)), 'postgres://u:senha@banco/x', 'fulano@exemplo.com', '10.20.30.40', J('eyJ', 'hbGciOiJIUzI1', '.', 'eyJzdWIiOiIxMjM0'), 'a1B2'.repeat(10), J('Bearer ', 'abcdef123456789')]) {
    assert.equal(limpar({ 'editor.x': s })['editor.x'], OCULTO, s); assert.ok(vaza({ x: s }), s)
  }
})
test('mantém o que é configuração comum', () => {
  const c = { 'editor.tokenColorCustomizations': { comments: '#fff' }, 'editor.fontSize': 14, 'workbench.colorTheme': 'Forest', '[html]': { 'editor.defaultFormatter': 'esbenp.prettier-vscode' }, 'liveServer.settings.host': '127.0.0.1', 'editor.maxTokenizationLineLength': 200, 'git.autofetch': true }
  const r = limpar(c)
  for (const k of Object.keys(c)) if (k !== 'liveServer.settings.host') assert.deepEqual(r[k], c[k])
})
test('troca a pasta pessoal por ~', () => { assert.equal(limpar('/Users/alguem/x/y'), '~/x/y'); assert.ok(vaza('/Users/alguem/x')) })
test('lê JSON com comentário e vírgula sobrando', () => assert.deepEqual(lerJsonc('{ // oi\n "a": "http://x//y", /* z */ "b": [1,2,], }'), { a: 'http://x//y', b: [1, 2] }))
test('o vigia e o site usam a mesma limpeza', () => assert.equal(readFileSync('agente/limpar.mjs', 'utf8'), readFileSync('src/lib/limpar.mjs', 'utf8')))
test('o vigia e o site geram o mesmo perfil', () => assert.equal(readFileSync('agente/perfil.mjs', 'utf8'), readFileSync('src/lib/perfil.mjs', 'utf8')))
