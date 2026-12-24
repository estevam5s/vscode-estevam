import { createHash, timingSafeEqual } from 'node:crypto'
import { revalidateTag } from 'next/cache'
import { ETIQUETA, gravar, ler, lerDireto, type Estado } from '@/lib/dados'
import { comparar } from '@/lib/mudancas'
import { instalador } from '@/lib/arquivos'
import { limpar, vaza } from '@/lib/limpar.mjs'

export const dynamic = 'force-dynamic'
const LIMITE = 2_000_000

const semNada = { type: 'object', properties: {}, additionalProperties: false }
const LEITURA = [
  { name: 'resumo', description: 'Versão do VS Code, tema, quantidade de extensões e hora da última atualização.', inputSchema: semNada },
  { name: 'listar_extensoes', description: 'Extensões instaladas no VS Code do Estevam, com versão e descrição. Aceita um trecho para filtrar.', inputSchema: { type: 'object', properties: { busca: { type: 'string' } }, additionalProperties: false } },
  { name: 'ler_configuracoes', description: 'O settings.json do usuário, ou só as chaves que contêm o trecho pedido.', inputSchema: { type: 'object', properties: { busca: { type: 'string' } }, additionalProperties: false } },
  { name: 'ler_atalhos', description: 'Os atalhos de teclado do keybindings.json.', inputSchema: semNada },
  { name: 'ler_snippets', description: 'Os trechos de código (snippets) do usuário.', inputSchema: semNada },
  { name: 'ver_tema', description: 'Tema de cores em uso, com as cores.', inputSchema: semNada },
  { name: 'mudancas', description: 'O que mudou por último: extensões instaladas ou removidas e configurações alteradas.', inputSchema: semNada },
  { name: 'comandos_de_instalacao', description: 'Comandos para instalar as mesmas extensões em outro VS Code.', inputSchema: semNada },
].map((f) => ({ ...f, annotations: { readOnlyHint: true } }))
const ESCRITA = [{ name: 'sincronizar', description: 'Recebe o estado do VS Code enviado pelo vigia do Mac.', inputSchema: { type: 'object', properties: { estado: { type: 'object' } }, required: ['estado'] } }]

const dono = (req: Request) => {
  const certo = process.env.VSCODE_SYNC_TOKEN, veio = (req.headers.get('authorization') || '').replace(/^Bearer /, '')
  if (!certo || certo.length < 32 || !veio) return false
  const h = (s: string) => createHash('sha256').update(s).digest()
  return timingSafeEqual(h(certo), h(veio))
}

const obj = (v: unknown): v is Record<string, any> => !!v && typeof v === 'object' && !Array.isArray(v)
function conferir(e: any): string | null {
  if (!obj(e) || e.v !== 1 || !/^[0-9a-f]{16}$/.test(e.hash)) return 'formato desconhecido'
  if (!obj(e.settings) || !Array.isArray(e.keybindings) || !obj(e.snippets) || !Array.isArray(e.mcp) || !obj(e.editor) || !obj(e.editor.maquina)) return 'faltam partes'
  if (!obj(e.tema) || typeof e.tema.nome !== 'string' || !obj(e.tema.colors) || !Array.isArray(e.tema.tokenColors)) return 'tema inválido'
  if (!Array.isArray(e.extensoes) || e.extensoes.length > 2000 || !e.extensoes.every((x: any) => obj(x) && /^[\w-]+\.[\w.-]+$/.test(x.id) && ['nome', 'versao', 'descricao', 'autor'].every((k) => typeof x[k] === 'string') && Array.isArray(x.categorias) && obj(x.contribui))) return 'extensões inválidas'
  return vaza(e) ? 'recusado: há algo com cara de segredo' : null
}

async function sincronizar(bruto: any) {
  const erro = conferir(bruto)
  if (erro) throw new Error(erro)
  const em = new Date().toISOString(), antes = await lerDireto()
  const estado = { ...bruto, settings: limpar(bruto.settings), em } as Estado
  const novas = comparar(antes?.estado, estado, em)
  await gravar({ estado, mudancas: [...novas, ...(antes?.mudancas ?? [])].slice(0, 300) })
  revalidateTag(ETIQUETA, { expire: 0 })
  return `atualizado: ${estado.extensoes.length} extensões, ${novas.length} mudança(s)`
}

async function chamar(nome: string, a: any) {
  const d = await ler()
  if (!d) return 'Ainda sem dados.'
  const e = d.estado, busca = typeof a?.busca === 'string' ? a.busca.toLowerCase().slice(0, 100) : ''
  switch (nome) {
    case 'resumo': return { vscode: e.editor.versao, sistema: 'macOS ' + e.editor.maquina.macos, tema: e.tema.nome, icones: e.settings['workbench.iconTheme'] ?? null, extensoes: e.extensoes.length, configuracoes: Object.keys(e.settings).length, atualizado: e.em }
    case 'listar_extensoes': return e.extensoes.filter((x) => !busca || `${x.id} ${x.nome} ${x.descricao}`.toLowerCase().includes(busca)).map(({ id, nome, autor, versao, descricao, desativada, instalada }) => ({ id, nome, autor, versao, descricao, desativada, instalada }))
    case 'ler_configuracoes': return Object.fromEntries(Object.entries(e.settings).filter(([k]) => k.toLowerCase().includes(busca)))
    case 'ler_atalhos': return e.keybindings
    case 'ler_snippets': return e.snippets
    case 'ver_tema': return { nome: e.tema.nome, extensao: e.tema.de, claro: e.tema.claro, cores: e.tema.colors }
    case 'mudancas': return d.mudancas.slice(0, 50)
    case 'comandos_de_instalacao': return instalador(e)
  }
  return undefined
}

export async function POST(req: Request) {
  const texto = await req.text()
  if (texto.length > LIMITE) return Response.json({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'grande demais' } }, { status: 413 })
  let m: any
  try { m = JSON.parse(texto) } catch { return Response.json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'JSON inválido' } }, { status: 400 }) }
  if (!obj(m) || typeof m.method !== 'string') return Response.json({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'pedido inválido' } }, { status: 400 })
  if (m.id === undefined) return new Response(null, { status: 202 })
  const ok = (result: unknown) => Response.json({ jsonrpc: '2.0', id: m.id, result }, { headers: { 'cache-control': 'no-store' } })
  const nao = (code: number, message: string, status = 200) => Response.json({ jsonrpc: '2.0', id: m.id, error: { code, message } }, { status })
  const meu = dono(req)
  if (m.method === 'initialize') return ok({ protocolVersion: ['2024-11-05', '2025-03-26', '2025-06-18'].includes(m.params?.protocolVersion) ? m.params.protocolVersion : '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'vscode-estevam', version: '2.0.0' } })
  if (m.method === 'ping') return ok({})
  if (m.method === 'tools/list') return ok({ tools: meu ? [...LEITURA, ...ESCRITA] : LEITURA })
  if (m.method !== 'tools/call') return nao(-32601, 'método desconhecido')
  const nome = m.params?.name, a = m.params?.arguments
  try {
    if (nome === 'sincronizar') { if (!meu) return nao(-32001, 'só o dono pode enviar', 401); return ok({ content: [{ type: 'text', text: await sincronizar(a?.estado) }] }) }
    const r = LEITURA.some((f) => f.name === nome) ? await chamar(nome, a) : undefined
    if (r === undefined) return nao(-32602, 'ferramenta desconhecida')
    return ok({ content: [{ type: 'text', text: typeof r === 'string' ? r : JSON.stringify(r, null, 2) }] })
  } catch (e) {
    console.error('mcp', nome, e)
    return ok({ isError: true, content: [{ type: 'text', text: nome === 'sincronizar' ? (e as Error).message : 'Não consegui ler agora.' }] })
  }
}
export const GET = () => new Response('Servidor MCP. Use POST com JSON-RPC.', { status: 405, headers: { allow: 'POST' } })
