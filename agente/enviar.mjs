// Vigia do VS Code: o macOS chama este arquivo quando algo muda. Uso: enviar.mjs [--mostrar] [--forcar]
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { coletar } from './coletar.mjs'
import { vaza } from './limpar.mjs'

const AQUI = dirname(fileURLToPath(import.meta.url)), ESTADO = join(AQUI, 'ultimo.txt')
const espera = (ms) => new Promise((r) => setTimeout(r, ms))
const log = (t) => console.log(new Date().toLocaleString('pt-BR'), t)
const ultimo = () => { try { return readFileSync(ESTADO, 'utf8') } catch { return '' } }

if (process.argv.includes('--mostrar')) { console.log(JSON.stringify(coletar(), null, 2)); process.exit() }
const { url, token } = JSON.parse(readFileSync(join(AQUI, 'config.json'), 'utf8'))

async function enviar(dados) {
  const r = await fetch(url, { method: 'POST', signal: AbortSignal.timeout(30000),
    headers: { 'content-type': 'application/json', accept: 'application/json', authorization: `Bearer ${token}` },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'sincronizar', arguments: { estado: dados } } }) })
  const j = await r.json().catch(() => null)
  if (!r.ok || !j?.result || j.result.isError) throw new Error(`site respondeu ${r.status}: ${j?.result?.content?.[0]?.text || j?.error?.message || ''}`)
  return j.result.content[0].text
}

let forcar = process.argv.includes('--forcar'), falhas = 0
for (;;) {
  await espera(1500) // o editor grava em partes: espera assentar
  let dados
  try { dados = coletar() } catch (e) { if (++falhas > 4) { log('não consegui ler: ' + e.message); process.exit(1) } continue }
  if (!forcar && dados.hash === ultimo()) break
  if (vaza(dados)) { log('não enviei: sobrou algo com cara de segredo'); process.exit(1) }
  try { log(await enviar(dados)); writeFileSync(ESTADO, dados.hash); forcar = false; falhas = 0 }
  catch (e) { log(e.message); if (++falhas > 4) process.exit(1); await espera(5000 * falhas) }
}
