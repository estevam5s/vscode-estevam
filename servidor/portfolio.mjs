// Roda na VPS, dentro do contêiner do portal (tem o banco e o código dos repositórios, só leitura).
// Junta projetos, stack, GitHub e extensões publicadas e manda ao site por MCP. Chamado por portfolio.sh a cada 6 horas.
import { createRequire } from 'node:module'
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs'
import { extname, join } from 'node:path'
const pg = createRequire('/app/')('pg')
const db = new pg.Client({ connectionString: process.env.DATABASE_URL }); await db.connect()
const pedir = async (u, o) => { const r = await fetch(u, { signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'vscode-ao-vivo' }, ...o }); if (!r.ok) throw new Error(`${new URL(u).host} ${r.status}`); return r }
const talvez = async (nome, f) => { try { return await f() } catch (e) { console.error(nome, e.message); return null } }

// ───── projetos: só o que é meu e pode ser visto. Ferramentas de terceiros da VPS e telas internas não entram ou vão sem endereço.
const FORA = /^(Cofre de senhas da PMF|Home Assistant|n8n|Chatwoot|EasyPanel|Evolution API|Hermes|Jupyter|Monitor de RAM|OpenClaw|Portainer|Supabase \(self|Vaultwarden|VS Code no navegador|Galeria de fotos|Zynio)/
const SEM_ENDERECO = /^(Ápice|Nimbo|Trilho|Central do Mac|J\.A\.R\.V\.I\.S$|Gerenciador de domínios|Portal de sistemas|PX Office|Vila da VPS|VPS Dashboard|BI do restaurante|Relatório dos garçons)/
const NOMES = { Dashboard: 'SupaDash Pro', 'LG TV Control': 'Sala de Controle, TV LG', 'Pedacinho do Céu': 'CaixaChef', 'Consumo da equipe': 'Gestão de Consumo', Estoque: 'Estoque do Pedacinho do Céu', 'Gestão de Equipe': 'Gestão de equipe do restaurante', 'Supabase Guard (Segurança)': 'Supabase Guard' }
// Painéis internos entram com texto curto: nada de como funcionam por dentro nem do que guardam.
const TEXTOS = {
  'Central do Mac': 'Painel para cuidar do meu Mac pelo navegador: processos, disco e programas.', 'J.A.R.V.I.S Painel': 'Conta, aparelhos e personalização do assistente JARVIS.', 'VPS Dashboard': 'Painel do meu servidor: consumo, serviços e registros.',
  'Ápice': 'Reúne os projetos que tenho na Vercel em uma tela só.', Nimbo: 'Reúne domínios e serviços que tenho na Cloudflare.', Trilho: 'Reúne as vendas e assinaturas de todos os meus produtos.', 'Gerenciador de domínios': 'Vencimento e situação dos meus domínios.',
  'PX Office': 'Escritório em 3D onde cada agente de IA é um personagem.', 'Vila da VPS': 'Os serviços do servidor viram personagens de uma vila em pixel art.', 'Supabase Guard (Segurança)': 'Auditoria defensiva de segurança para projetos que usam Supabase.',
  Cliste: 'Sistema para barbearias: agenda por barbeiro, clientes, comissões e caixa por forma de pagamento.', Encaixe: 'Loja e painel das minhas extensões do VS Code, com publicação no Marketplace e estatísticas.', 'Relatório de vendas': 'Relatório de vendas do restaurante, com acesso por senha.',
  BankFlow: 'Transforma o PDF do extrato bancário em planilha. Exporta para Excel, CSV, OFX e QIF.', 'Provisionamento PMF (FOG)': 'Formatação de computadores pela rede com o FOG, inventário e imagens, para a Prefeitura de Florianópolis.',
  Dashboard: 'Painel que reúne vários projetos do Supabase: bancos, uso, alertas e gráficos.', 'Raio-X': 'Mostra o que uma conexão revela: endereço IP, rede, navegador e aparelho.',
  'J.A.R.V.I.S': 'Assistente pessoal por voz para macOS, com painel próprio.', 'Site pessoal': 'Meu site e portfólio.', 'Portal de sistemas': 'Catálogo de tudo o que publico, com disponibilidade, certificados e histórico.',
  NexoDesk: 'Acesso remoto entre Windows e macOS, com aplicativo e servidor próprios.', 'Iron Man': 'Página que se anima conforme a rolagem, inspirada no Homem de Ferro.', 'LG TV Control': 'Controle da TV LG pelo navegador, com volume, aplicativos e canais.',
}
const PESSOAIS = { Artigos: 'Página que reúne artigos.', 'Página de links': 'Meus endereços e perfis em um lugar só.', 'Blog pessoal': 'Blog com textos sobre programação.', 'Currículo': 'Meu currículo em página da web.', 'Página inicial': 'Página de entrada em Python e Streamlit.', 'Página de apresentação': 'Página de apresentação pessoal.', Newsletter: 'Página da newsletter.', 'Portfólio': 'Portfólio de projetos.', 'Meu setup': 'Equipamentos e programas que uso no dia a dia.', 'VS Code ao vivo': 'Este site: o meu editor, atualizado sozinho.' }
const TIPOS = { VPS: 'Infraestrutura', PMF: 'Prefeitura', Cliente: 'Clientes', 'Pedacinho do Céu': 'Restaurante', Ferramenta: 'Ferramentas', 'Linguagem de programação': 'Linguagens', 'Acadêmico': 'Acadêmicos', Pessoal: 'Pessoais' }
const { rows } = await db.query('select id, name, url, category, expected_status, description, repo_url from systems order by favorite desc, name')
const minusculo = (r) => r.replace(/^https:\/\/github\.com\//, '').replace(/\/$/, '').toLowerCase()

// ───── stack: linguagens pelo tamanho do código e ferramentas pelos manifestos
const LINGUAS = { '.py': 'Python', '.ts': 'TypeScript', '.tsx': 'TypeScript', '.mts': 'TypeScript', '.js': 'JavaScript', '.jsx': 'JavaScript', '.mjs': 'JavaScript', '.cjs': 'JavaScript', '.sql': 'SQL', '.css': 'CSS', '.scss': 'CSS', '.html': 'HTML', '.vue': 'Vue', '.astro': 'Astro', '.sh': 'Shell', '.aft': 'Aft', '.al': 'Aft', '.swift': 'Swift', '.rs': 'Rust', '.go': 'Go', '.c': 'C', '.h': 'C', '.cpp': 'C++', '.java': 'Java', '.kt': 'Kotlin', '.php': 'PHP', '.ps1': 'PowerShell', '.ino': 'Arduino' }
const F = [ // [grupo, nome, dependências]
  ['Interface', 'React', ['react']], ['Interface', 'Next.js', ['next']], ['Interface', 'Vue', ['vue']], ['Interface', 'Astro', ['astro']], ['Interface', 'Vite', ['vite']], ['Interface', 'Tailwind CSS', ['tailwindcss']], ['Interface', 'Radix UI', [/^@radix-ui\//, 'radix-ui']], ['Interface', 'React Native e Expo', ['expo', 'react-native']], ['Interface', 'Three.js', ['three']], ['Interface', 'Framer Motion', ['framer-motion', 'motion']], ['Interface', 'GSAP', ['gsap']], ['Interface', 'Recharts', ['recharts']],
  ['Servidor', 'Express', ['express']], ['Servidor', 'Fastify', ['fastify']], ['Servidor', 'FastAPI', ['fastapi']], ['Servidor', 'Flask', ['flask']], ['Servidor', 'Model Context Protocol', ['@modelcontextprotocol/sdk', 'mcp']], ['Servidor', 'WebSocket', ['ws', 'socket.io', 'websockets']], ['Servidor', 'Zod', ['zod']],
  ['Dados', 'Supabase', [/^@supabase\//, 'supabase']], ['Dados', 'PostgreSQL', ['pg', 'postgres', 'psycopg', 'psycopg2', 'psycopg2-binary', '@neondatabase/serverless']], ['Dados', 'Prisma', ['prisma', '@prisma/client']], ['Dados', 'Drizzle', ['drizzle-orm']], ['Dados', 'Redis', ['redis', 'ioredis', '@upstash/redis']], ['Dados', 'SQLite', ['better-sqlite3', 'sqlite3', 'sql.js']], ['Dados', 'Pandas', ['pandas']], ['Dados', 'NumPy', ['numpy']], ['Dados', 'Streamlit', ['streamlit']], ['Dados', 'Plotly', ['plotly', 'plotly.js']],
  ['Integrações', 'Stripe', ['stripe', '@stripe/stripe-js']], ['Integrações', 'OpenAI e NVIDIA NIM', ['openai']], ['Integrações', 'Claude', ['@anthropic-ai/sdk', 'anthropic']], ['Integrações', 'Telegram', ['telegraf', 'python-telegram-bot', 'node-telegram-bot-api', 'grammy']],
  ['Qualidade', 'TypeScript', ['typescript']], ['Qualidade', 'Playwright', ['playwright', '@playwright/test']], ['Qualidade', 'Vitest', ['vitest']], ['Qualidade', 'Pytest', ['pytest']], ['Qualidade', 'ESLint', ['eslint']],
]
const PULAR = /^(node_modules|vendor|terceiros|third_party|dist|build|out|public|\.git|\.next|coverage|\._.*|__pycache__|migrations_old)$/
function ler(raiz) {
  const tam = {}, deps = new Set(); let docker = false, acoes = false
  const andar = (p, n) => {
    let itens; try { itens = readdirSync(p, { withFileTypes: true }) } catch { return }
    for (const i of itens) {
      const c = join(p, i.name)
      if (i.isDirectory()) { if (i.name === 'workflows' && p.endsWith('.github')) acoes = true; if (n < 9 && !PULAR.test(i.name)) andar(c, n + 1); continue }
      if (!i.isFile() || i.name.startsWith('._')) continue
      if (/^(docker-compose.*|Dockerfile.*)$/i.test(i.name)) docker = true
      if (i.name === 'package.json') try { const j = JSON.parse(readFileSync(c, 'utf8')); for (const k of Object.keys({ ...j.dependencies, ...j.devDependencies })) deps.add(k) } catch { /* modelo com lacunas */ }
      if (/^(requirements.*\.txt|pyproject\.toml)$/.test(i.name)) for (const l of readFileSync(c, 'utf8').split('\n')) { const m = /^\s*["']?([A-Za-z][\w.-]*)/.exec(l); if (m) deps.add(m[1].toLowerCase()) }
      const l = LINGUAS[extname(i.name).toLowerCase()]
      if (l && !/\.min\.|\.d\.ts$|bundle/.test(i.name)) { const s = statSync(c).size; if (s < 400_000) tam[l] = (tam[l] || 0) + s }
    }
  }
  andar(raiz, 0)
  const usa = F.filter(([, , d]) => d.some((x) => (typeof x === 'string' ? deps.has(x) : [...deps].some((k) => x.test(k))))).map(([g, n]) => [g, n])
  if (docker) usa.push(['Publicação', 'Docker']); if (acoes) usa.push(['Publicação', 'GitHub Actions'])
  return { tam, usa }
}
const codigos = new Map(), ling = {}, ferr = {}
for (const dono of readdirSync('/codigos')) for (const r of existsSync('/codigos/' + dono) && statSync('/codigos/' + dono).isDirectory() ? readdirSync('/codigos/' + dono) : []) {
  const p = `/codigos/${dono}/${r}`; if (!statSync(p).isDirectory() || ['dataforge', 'alloy'].includes(r)) continue // nomes antigos da aft
  const x = ler(p); codigos.set(`${dono}/${r}`.toLowerCase(), x)
  for (const [l, b] of Object.entries(x.tam)) { const e = (ling[l] ||= { nome: l, bytes: 0, projetos: 0 }); e.bytes += b; if (b > 2000) e.projetos++ }
  for (const [g, n] of x.usa) (ferr[n] ||= { nome: n, grupo: g, projetos: 0 }).projetos++
}
const maiorLingua = (t) => Object.entries(t).filter(([l]) => !['HTML', 'CSS', 'Shell', 'SQL'].includes(l)).sort((a, b) => b[1] - a[1])[0]?.[0]

// ───── imagens: pelo link público do portal, que só mostra os sistemas escolhidos aqui
const meus = rows.filter((s) => !FORA.test(s.name))
const comEndereco = meus.filter((s) => !SEM_ENDERECO.test(s.name))
let cod = (await db.query("select code from vitrines where titulo='Projetos do site VS Code' limit 1")).rows[0]?.code
if (!cod) { cod = (await import('node:crypto')).randomBytes(18).toString('base64url'); await db.query('insert into vitrines(code, titulo, recado, ids) values ($1,$2,$3,$4)', [cod, 'Projetos do site VS Code', '', comEndereco.map((s) => s.id)]) }
else await db.query('update vitrines set ids=$2 where code=$1', [cod, comEndereco.map((s) => s.id)])
const temImagem = new Map()
{ const html = await talvez('vitrine', async () => (await pedir('https://sistemas.estevamsouza.com.br/ver/' + cod)).text()) || ''
  for (const m of html.matchAll(new RegExp(`/ver/${cod}/imagem/([0-9a-f-]{36})\\?v=(\\d+)`, 'g'))) temImagem.set(m[1], `https://sistemas.estevamsouza.com.br/ver/${cod}/imagem/${m[1]}?v=${m[2]}`) }

const gh = await talvez('github repos', async () => { const t = []; for (let p = 1; p < 4; p++) { const l = await (await pedir(`https://api.github.com/users/estevam5s/repos?per_page=100&page=${p}`)).json(); t.push(...l); if (l.length < 100) break } return t })
const publicos = new Set((gh || []).map((r) => r.full_name.toLowerCase()))
const projetos = meus.map((s) => {
  const rep = minusculo(s.repo_url || ''), x = codigos.get(rep) || (rep.startsWith('sistemas-saas') ? codigos.get('estevam5s/' + rep.split('/')[1]) : null)
  const tec = x ? [...new Set([maiorLingua(x.tam), ...x.usa.map(([, n]) => n).filter((n) => !['TypeScript', 'ESLint', 'Vite', 'Zod', 'Docker', 'GitHub Actions'].includes(n))])].filter(Boolean).slice(0, 6) : []
  const nome = NOMES[s.name] || s.name.replace(/^Site (\w+)\.estevamsouza$/, (_, n) => ({ artigos: 'Artigos', bio: 'Página de links', blog: 'Blog pessoal', curriculo: 'Currículo', homepage: 'Página inicial', landingpage: 'Página de apresentação', newsletter: 'Newsletter', portfolio: 'Portfólio', setup: 'Meu setup', vscode: 'VS Code ao vivo' }[n] || n))
  const desc = TEXTOS[s.name] || (PESSOAIS[nome] || s.description).replace(/\s+/g, ' ')
  return { id: s.id, nome, descricao: desc.length > 220 ? desc.slice(0, 217).replace(/\s\S*$/, '') + '…' : desc, tipo: TIPOS[s.category] || s.category, url: SEM_ENDERECO.test(s.name) ? null : s.url.replace(/\/dashboard$/, ''), imagem: SEM_ENDERECO.test(s.name) ? null : temImagem.get(s.id) || null, tecnologias: tec, repo: publicos.has(rep) ? 'https://github.com/' + rep : null }
})

const extensoes = await talvez('marketplace', async () => {
  const j = await (await pedir('https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery?api-version=7.2-preview.1', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ filters: [{ criteria: [{ filterType: 18, value: 'EstevamSouza' }], pageSize: 100 }], flags: 914 }) })).json()
  return j.results[0].extensions.map((e) => { const n = Object.fromEntries((e.statistics || []).map((s) => [s.statisticName, s.value])); return { id: `${e.publisher.publisherName}.${e.extensionName}`, nome: e.displayName, descricao: e.shortDescription || '', versao: e.versions?.[0]?.version || '', instalacoes: Math.round(n.install || 0), baixadas: Math.round(n.updateCount || 0), nota: n.ratingcount ? Math.round(n.averagerating * 10) / 10 : null, avaliacoes: n.ratingcount || 0, publicada: e.publishedDate, atualizada: e.lastUpdated } }).sort((a, b) => b.instalacoes - a.instalacoes)
})
const github = await talvez('github', async () => {
  const [u, html] = await Promise.all([pedir('https://api.github.com/users/estevam5s').then((r) => r.json()), pedir('https://github.com/users/estevam5s/contributions').then((r) => r.text())])
  const dicas = new Map([...html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>\s*(No|[\d,]+) contribution/g)].map((m) => [m[1], m[2] === 'No' ? 0 : Number(m[2].replace(/,/g, ''))]))
  const calendario = [...html.matchAll(/<td[^>]*data-date="([\d-]+)"[^>]*>/g)].map((m) => ({ dia: m[1], n: dicas.get(/id="([^"]+)"/.exec(m[0])?.[1]) ?? 0 })).sort((a, b) => a.dia.localeCompare(b.dia))
  if (!gh || calendario.length < 300) throw new Error('página de contribuições mudou')
  return { usuario: 'estevam5s', desde: u.created_at, repositorios: u.public_repos, seguidores: u.followers, contribuicoes: calendario.reduce((s, d) => s + d.n, 0), calendario, repos: gh.filter((r) => !r.fork && !r.archived).sort((a, b) => b.stargazers_count - a.stargazers_count || b.pushed_at.localeCompare(a.pushed_at)).map((r) => ({ nome: r.name, descricao: r.description || '', linguagem: r.language, estrelas: r.stargazers_count, url: r.html_url, atualizado: r.pushed_at })) }
})
await db.end()
const dados = { v: 1, projetos, stack: { repositorios: codigos.size, linguagens: Object.values(ling).sort((a, b) => b.bytes - a.bytes), ferramentas: Object.values(ferr).sort((a, b) => b.projetos - a.projetos) }, github, extensoes }
if (!process.env.SITE_TOKEN) { process.stdout.write(JSON.stringify(dados) + '\n', () => process.exit()); await new Promise(() => {}) }
const r = await fetch(process.env.SITE_URL, { method: 'POST', signal: AbortSignal.timeout(30000), headers: { 'content-type': 'application/json', authorization: 'Bearer ' + process.env.SITE_TOKEN }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'sincronizar_portfolio', arguments: { portfolio: dados } } }) })
const j = await r.json(); console.log(new Date().toISOString(), j.result?.content?.[0]?.text || JSON.stringify(j.error)); process.exit(j.result && !j.result.isError ? 0 : 1)
