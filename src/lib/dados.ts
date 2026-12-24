import { get, put } from '@vercel/blob'
import { unstable_cache } from 'next/cache'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'

export type Extensao = { id: string; nome: string; autor: string; versao: string; descricao: string; categorias: string[]; instalada: string | null; desativada: boolean; fixada: boolean; previa: boolean; loja: boolean; icone: boolean; contribui: Record<string, number> }
export type Tema = { nome: string; de: string | null; claro: boolean; colors: Record<string, string>; tokenColors: any[] }
export type Estado = {
  v: number; hash: string; em?: string
  editor: { versao: string | null; arquitetura: string; maquina: { modelo: string; chip: string; memoria: number | null; macos: string } }
  settings: Record<string, unknown>; keybindings: Record<string, any>[]; tasks: unknown; snippets: Record<string, Record<string, any>>; mcp: string[]
  extensoes: Extensao[]; tema: Tema
}
export type Mudanca = { em: string; tipo: 'instalou' | 'removeu' | 'atualizou' | 'ligou' | 'desligou' | 'configurou' | 'apagou' | 'alterou'; alvo: string; nome: string; de?: string; para?: string }
export type Dados = { estado: Estado; mudancas: Mudanca[] }

export const ETIQUETA = 'vscode'
const NOME = 'vscode/dados.json'
const LOCAL = process.env.DADOS_LOCAL // só para testar no computador

export async function lerDireto(): Promise<Dados | null> {
  if (LOCAL) return readFile(LOCAL, 'utf8').then(JSON.parse, () => null)
  const r = await get(NOME, { access: 'private', useCache: false })
  return r?.stream ? new Response(r.stream).json() : null
}

export async function gravar(d: Dados) {
  const corpo = JSON.stringify(d)
  if (LOCAL) { await mkdir(dirname(LOCAL), { recursive: true }); return writeFile(LOCAL, corpo) }
  await put(NOME, corpo, { access: 'private', allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json' })
}

// A página fica pronta em cache e só é refeita quando chega mudança do Mac.
export const ler = unstable_cache(lerDireto, ['vscode-dados-1'], { tags: [ETIQUETA], revalidate: 3600 })
