// Vigia do VS Code: o macOS chama este arquivo quando algo muda. Uso: enviar.mjs [--mostrar] [--forcar]
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { coletar } from './coletar.mjs'
import { vaza } from './limpar.mjs'
import { horas } from './horas.mjs'
import { copiar } from './copia.mjs'

const AQUI = dirname(fileURLToPath(import.meta.url)), ESTADO = join(AQUI, 'ultimo.txt'), HORAS = join(AQUI, 'horas.json'), EXTRAS = join(AQUI, 'extras.json')
const espera = (ms) => new Promise((r) => setTimeout(r, ms))
const log = (t) => console.log(new Date().toLocaleString('pt-BR'), t)
const ultimo = () => { try { return readFileSync(ESTADO, 'utf8') } catch { return '' } }

if (process.argv.includes('--horas')) { const { dias, grade, ...r } = horas(HORAS); console.log(JSON.stringify(r, null, 2)); process.exit() }
if (process.argv.includes('--mostrar')) { console.log(JSON.stringify(coletar(), null, 2)); process.exit() }
const cfg = JSON.parse(readFileSync(join(AQUI, 'config.json'), 'utf8')), { url, token } = cfg

async function enviar(dados, ferramenta = 'sincronizar') {
  const r = await fetch(url, { method: 'POST', signal: AbortSignal.timeout(30000),
    headers: { 'content-type': 'application/json', accept: 'application/json', authorization: `Bearer ${token}` },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: ferramenta, arguments: { estado: dados } } }) })
  const j = await r.json().catch(() => null)
  if (!r.ok || !j?.result || j.result.isError) throw new Error(`site respondeu ${r.status}: ${j?.result?.content?.[0]?.text || j?.error?.message || ''}`)
  return j.result.content[0].text
}

const extras = (() => { try { return JSON.parse(readFileSync(EXTRAS, 'utf8')) } catch { return {} } })()
const lembrar = (x) => { Object.assign(extras, x); writeFileSync(EXTRAS, JSON.stringify(extras)) }
/** Horas (no máximo a cada 20 minutos) e cópia na VPS (quando algo muda, ou uma vez por dia). Falhar aqui não atrapalha o resto. */
async function complementos(dados, tudo) {
  try {
    if (tudo || Date.now() - (extras.horasEm || 0) > 20 * 60e3) {
      const h = horas(HORAS), marca = `${h.total}:${h.ultima}`
      if (tudo || marca !== extras.horas) log(await enviar(h, 'sincronizar_horas'))
      lembrar({ horasEm: Date.now(), horas: marca })
    }
  } catch (e) { log('horas: ' + e.message) }
  try {
    const dia = new Date().toLocaleDateString('sv')
    if (tudo || extras.copiaHash !== dados.hash || extras.copiaDia !== dia) {
      const c = copiar(cfg, dados, HORAS)
      if (c) { lembrar({ copiaHash: dados.hash, copiaDia: dia }); log(await enviar(c, 'registrar_copia')) }
    }
  } catch (e) { log('cópia: ' + e.message.split('\n')[0]) }
}

let forcar = process.argv.includes('--forcar'), falhas = 0
for (;;) {
  await espera(1500) // o editor grava em partes: espera assentar
  let dados
  try { dados = coletar() } catch (e) { if (++falhas > 4) { log('não consegui ler: ' + e.message); process.exit(1) } continue }
  if (!forcar && dados.hash === ultimo()) { await complementos(dados, process.argv.includes('--forcar')); break }
  if (vaza(dados)) { log('não enviei: sobrou algo com cara de segredo'); process.exit(1) }
  try { log(await enviar(dados)); writeFileSync(ESTADO, dados.hash); forcar = false; falhas = 0 }
  catch (e) { log(e.message); if (++falhas > 4) process.exit(1); await espera(5000 * falhas) }
}
