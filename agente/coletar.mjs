// Lê o VS Code deste Mac. Só leitura: nada aqui altera o editor.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { homedir, release, arch } from 'node:os'
import { join } from 'node:path'
import { limpar, lerJsonc } from './limpar.mjs'

const CASA = homedir()
export const USUARIO = process.env.VSC_USUARIO || join(CASA, 'Library/Application Support/Code/User')
export const EXTENSOES = process.env.VSC_EXTENSOES || join(CASA, '.vscode/extensions')
const APP = '/Applications/Visual Studio Code.app/Contents/Resources/app'

const ler = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : null)
const json = (p) => { const t = ler(p); return t === null ? null : lerJsonc(t) }
const suave = (f, senao) => { try { return f() } catch { return senao } }
const rodar = (c, a) => suave(() => execFileSync(c, a, { encoding: 'utf8', timeout: 8000, stdio: ['ignore', 'pipe', 'ignore'] }).trim(), '')

function manifesto(pasta) {
  const p = json(join(pasta, 'package.json')) || {}
  const n = suave(() => json(join(pasta, 'package.nls.json')), null) || {}
  const t = (s) => (typeof s === 'string' ? s.replace(/^%(.+)%$/, (m, k) => (typeof n[k] === 'string' ? n[k] : n[k]?.message ?? m)) : '')
  return { ...p, displayName: t(p.displayName) || p.name, description: t(p.description) }
}

function desativadas() {
  const db = join(USUARIO, 'globalStorage/state.vscdb')
  if (!existsSync(db)) return new Set()
  const r = rodar('/usr/bin/sqlite3', ['-readonly', db, "select value from ItemTable where key='extensionsIdentifiers/disabled'"])
  return new Set(suave(() => JSON.parse(r), []).map((e) => e.id.toLowerCase()))
}

function extensoes() {
  const lista = json(join(EXTENSOES, 'extensions.json')) || []
  const fora = desativadas(), porId = new Map()
  for (const e of lista) {
    const pasta = join(EXTENSOES, e.relativeLocation || '')
    if (!existsSync(join(pasta, 'package.json'))) continue
    const id = e.identifier.id.toLowerCase(), quando = e.metadata?.installedTimestamp || 0
    const antes = porId.get(id)
    if (antes && antes.quando > quando) continue // o VS Code guarda versões antigas até reiniciar
    const p = manifesto(pasta)
    const contribui = Object.fromEntries(Object.entries(p.contributes || {}).map(([k, v]) => [k, k === 'configuration'
      ? [v].flat().reduce((s, c) => s + Object.keys(c?.properties || {}).length, 0)
      : Array.isArray(v) ? v.length : v && typeof v === 'object' ? Object.keys(v).length : 1]).filter(([, n]) => n))
    porId.set(id, { quando, pasta, manifesto: p, dado: {
      id: e.identifier.id, nome: p.displayName, autor: e.metadata?.publisherDisplayName || p.publisher, versao: e.version,
      descricao: p.description, categorias: p.categories || [], instalada: quando ? new Date(quando).toISOString() : null,
      desativada: fora.has(id), fixada: !!e.metadata?.pinned, previa: !!e.metadata?.isPreReleaseVersion,
      loja: e.metadata?.source === 'gallery', icone: !!p.icon, contribui } })
  }
  return [...porId.values()]
}

function acharTema(nome, exts) {
  const padrao = join(APP, 'extensions')
  const pastas = exts.map((e) => [e.pasta, e.manifesto, e.dado.id])
  if (existsSync(padrao)) for (const d of readdirSync(padrao).filter((d) => d.startsWith('theme-'))) pastas.push([join(padrao, d), suave(() => manifesto(join(padrao, d)), {}), 'VS Code'])
  for (const [pasta, p, de] of pastas) for (const t of p.contributes?.themes || []) {
    if (t.id !== nome && t.label !== nome) continue
    const abrir = (arq, volta = 0) => {
      const j = json(arq) || {}, base = j.include && volta < 5 ? abrir(join(arq, '..', j.include), volta + 1) : { colors: {}, tokenColors: [] }
      return { colors: { ...base.colors, ...j.colors }, tokenColors: [...base.tokenColors, ...(Array.isArray(j.tokenColors) ? j.tokenColors : [])] }
    }
    return { nome, de, claro: /^(vs|hc-light)$/.test(t.uiTheme), ...abrir(join(pasta, t.path)) }
  }
  return { nome, de: null, claro: false, colors: {}, tokenColors: [] }
}

export function coletar() {
  const exts = extensoes()
  const settings = json(join(USUARIO, 'settings.json')) || {}
  const pasta = join(USUARIO, 'snippets')
  const snippets = {}
  if (existsSync(pasta)) for (const f of readdirSync(pasta)) if (/\.(json|code-snippets)$/.test(f) && !f.startsWith('._')) snippets[f] = limpar(suave(() => json(join(pasta, f)), {}) || {}, false)
  const produto = suave(() => JSON.parse(ler(join(APP, 'package.json'))), {})
  const mcp = suave(() => json(join(USUARIO, 'mcp.json')), null)
  const maquina = { modelo: rodar('/usr/sbin/sysctl', ['-n', 'hw.model']), chip: rodar('/usr/sbin/sysctl', ['-n', 'machdep.cpu.brand_string']),
    memoria: Math.round(Number(rodar('/usr/sbin/sysctl', ['-n', 'hw.memsize'])) / 2 ** 30) || null, macos: rodar('/usr/bin/sw_vers', ['-productVersion']) || release() }
  const tema = acharTema(settings['workbench.colorTheme'] || 'Default Dark Modern', exts)
  const dados = {
    v: 1, editor: { versao: produto.version || null, arquitetura: arch(), maquina },
    settings: limpar(settings), keybindings: limpar(json(join(USUARIO, 'keybindings.json')) || [], false), tasks: limpar(json(join(USUARIO, 'tasks.json'))),
    snippets, mcp: Object.keys(mcp?.servers || {}).map((n) => limpar(n)),
    extensoes: exts.map((e) => limpar(e.dado, false)).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')), tema,
  }
  return { ...dados, hash: createHash('sha256').update(JSON.stringify(dados)).digest('hex').slice(0, 16) }
}
