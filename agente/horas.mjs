// Horas de programação, calculadas pelas marcas de tempo que já existem neste Mac:
// cada salvamento no VS Code (histórico local) e cada commit meu. Só saem daqui totais: nenhum nome de arquivo ou de projeto.
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync, renameSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { homedir } from 'node:os'
import { join, extname } from 'node:path'
import { USUARIO } from './coletar.mjs'

export const PAUSA = 30, INICIO = 15 // minutos: intervalo máximo contado como trabalho contínuo, e quanto vale a primeira marca de um período
const LINGUAS = { '.py': 'Python', '.ts': 'TypeScript', '.tsx': 'TypeScript', '.js': 'JavaScript', '.jsx': 'JavaScript', '.mjs': 'JavaScript', '.sql': 'SQL', '.html': 'HTML', '.css': 'CSS', '.scss': 'CSS', '.md': 'Markdown', '.mdx': 'Markdown', '.json': 'JSON', '.sh': 'Shell', '.aft': 'Aft', '.al': 'Aft', '.df': 'Aft', '.vue': 'Vue', '.astro': 'Astro', '.ipynb': 'Jupyter', '.yml': 'YAML', '.yaml': 'YAML', '.c': 'C', '.h': 'C', '.cpp': 'C++', '.java': 'Java', '.cs': 'C#', '.lua': 'Lua', '.php': 'PHP', '.rs': 'Rust', '.go': 'Go', '.prisma': 'Prisma' }
const PROJETOS = process.env.VSC_PROJETOS || '/Volumes/Sistemas/Document-macos/sistemas'
const PULAR = /^(node_modules|\.next|\.venv|dist|out|build)$|^\._/
// Repositórios com datas criadas por ferramenta (demonstrações do CommitForge): não contam.
export const DATAS_FALSAS = /commitforge|site-lua|commitando-passado/i

const guardado = (p) => { try { return JSON.parse(readFileSync(p, 'utf8')) } catch { return {} } }

function salvamentos(marcas) {
  const raiz = join(USUARIO, 'History')
  if (!existsSync(raiz)) return
  for (const d of readdirSync(raiz)) {
    let j; try { j = JSON.parse(readFileSync(join(raiz, d, 'entries.json'), 'utf8')) } catch { continue }
    const lingua = LINGUAS[extname(j.resource || '').toLowerCase()] || ''
    for (const e of j.entries || []) if (e.timestamp > 0) marcas[Math.floor(e.timestamp / 60000)] ||= lingua || 1
  }
}

function repositorios(pasta, nivel = 0, r = []) {
  let itens; try { itens = readdirSync(pasta, { withFileTypes: true }) } catch { return r }
  if (itens.some((i) => i.name === '.git')) { r.push(pasta); return r }
  if (nivel < 5) for (const i of itens) if (i.isDirectory() && !PULAR.test(i.name)) repositorios(join(pasta, i.name), nivel + 1, r)
  return r
}
function commits(est) {
  if (!existsSync(PROJETOS) || Date.now() - (est.gitEm || 0) < 6 * 3600e3) return
  const desde = new Date((est.gitEm || Date.now()) - 7 * 86400e3).toISOString()
  let leu = 0
  for (const p of repositorios(PROJETOS)) {
    if (DATAS_FALSAS.test(p)) continue
    try {
      const o = execFileSync('/usr/bin/git', ['-C', p, 'log', '--all', '--author=estevam', '-i', '--since=' + desde, '--format=%at'], { encoding: 'utf8', timeout: 6000, stdio: ['ignore', 'pipe', 'ignore'] })
      for (const t of o.split('\n')) if (t) est.git[Math.floor(Number(t) / 60)] = 1
      leu++
    } catch { /* repositório sem commits ou disco ocupado */ }
  }
  if (leu) est.gitEm = Date.now()
}

const local = (min) => { const d = new Date(min * 60000); return { dia: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, semana: d.getDay(), hora: d.getHours() } }

/** Soma as marcas (minutos desde 1970): o intervalo até a próxima conta se for curto; senão começa outro período. */
export function somar(vs, git) {
  const todos = [...new Set([...Object.keys(vs), ...Object.keys(git)].map(Number))].sort((a, b) => a - b)
  const dias = {}, grade = Array.from({ length: 7 }, () => Array(24).fill(0)), linguagens = {}
  let total = 0, periodos = 0, antes = null
  for (const t of todos) {
    const perto = antes !== null && t - antes <= PAUSA, m = perto ? t - antes : INICIO
    if (!perto) periodos++
    const l = local(t), li = vs[t]
    dias[l.dia] = (dias[l.dia] || 0) + m; grade[l.semana][l.hora] += m; total += m
    if (typeof li === 'string') linguagens[li] = (linguagens[li] || 0) + m
    antes = t
  }
  return { total, periodos, dias, grade, linguagens, desde: todos.length ? local(todos[0]).dia : null, ultima: antes === null ? null : new Date(antes * 60000).toISOString() }
}

export function horas(arquivo) {
  const est = { vs: {}, git: {}, gitEm: 0, ...guardado(arquivo) }
  salvamentos(est.vs); commits(est)
  // Guarda as marcas: o VS Code apaga o histórico antigo, e o total não pode diminuir por isso.
  writeFileSync(arquivo + '.novo', JSON.stringify(est), { mode: 0o600 }); renameSync(arquivo + '.novo', arquivo)
  return { v: 1, ...somar(est.vs, est.git), fontes: { salvamentos: Object.keys(est.vs).length, commits: Object.keys(est.git).length }, regra: { pausa: PAUSA, inicio: INICIO } }
}
