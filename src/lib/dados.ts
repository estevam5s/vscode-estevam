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

export type Horas = { v: 1; em?: string; total: number; periodos: number; desde: string | null; ultima: string | null; dias: Record<string, number>; grade: number[][]; linguagens: Record<string, number>; fontes: { salvamentos: number; commits: number }; regra: { pausa: number; inicio: number } }
export type Projeto = { id: string; nome: string; descricao: string; tipo: string; url: string | null; imagem: string | null; tecnologias: string[]; repo: string | null }
export type Publicada = { id: string; nome: string; descricao: string; versao: string; instalacoes: number; baixadas: number; nota: number | null; avaliacoes: number; publicada: string; atualizada: string }
export type GitHub = { usuario: string; desde: string; repositorios: number; seguidores: number; contribuicoes: number; calendario: { dia: string; n: number }[]; repos: { nome: string; descricao: string; linguagem: string | null; estrelas: number; url: string; atualizado: string }[] }
export type Portfolio = { v: 1; em?: string; projetos: Projeto[]; stack: { repositorios: number; linguagens: { nome: string; bytes: number; projetos: number }[]; ferramentas: { nome: string; grupo: string; projetos: number }[] }; github: GitHub | null; extensoes: Publicada[] | null }
export type Copia = { em: string; tamanho: number; guardadas: number; total: number; itens: string[]; extensoes: number; conferida: boolean }
export type Partes = { horas: Horas; portfolio: Portfolio; copia: { ultima: Copia; anteriores: { em: string; tamanho: number }[] } }

export const ETIQUETA = 'vscode'
const NOME = 'vscode/dados.json'
const LOCAL = process.env.DADOS_LOCAL // só para testar no computador

async function abrir(nome: string) {
  if (LOCAL) return readFile(LOCAL.replace(/d\.json$/, nome.split('/')[1]), 'utf8').then(JSON.parse, () => null)
  const r = await get(nome, { access: 'private', useCache: false })
  return r?.stream ? new Response(r.stream).json() : null
}

export const lerDireto = (): Promise<Dados | null> => abrir(NOME)
export const lerParteDireto = <K extends keyof Partes>(k: K): Promise<Partes[K] | null> => abrir(`vscode/${k}.json`)

async function guardar(nome: string, d: unknown) {
  const corpo = JSON.stringify(d)
  if (LOCAL) { await mkdir(dirname(LOCAL), { recursive: true }); return void (await writeFile(LOCAL.replace(/d\.json$/, nome.split('/')[1]), corpo)) }
  await put(nome, corpo, { access: 'private', allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json' })
}

export const gravar = (d: Dados) => guardar(NOME, d)
export const gravarParte = <K extends keyof Partes>(k: K, d: Partes[K]) => guardar(`vscode/${k}.json`, d)

// A página fica pronta em cache e só é refeita quando chega mudança do Mac.
export const ler = unstable_cache(lerDireto, ['vscode-dados-1'], { tags: [ETIQUETA], revalidate: 3600 })
const emCache = unstable_cache((k: keyof Partes) => lerParteDireto(k), ['vscode-parte-1'], { tags: [ETIQUETA], revalidate: 21600 })
export const lerParte = <K extends keyof Partes>(k: K) => emCache(k).catch(() => null) as Promise<Partes[K] | null>
/** Muda sempre que qualquer parte muda: é o que as páginas abertas comparam. */
export async function marca() {
  const [d, h, p, c] = await Promise.all([ler().catch(() => null), lerParte('horas'), lerParte('portfolio'), lerParte('copia')])
  return { marca: [d?.estado.hash ?? '', h?.em ?? '', p?.em ?? '', c?.ultima.em ?? ''].join('|'), em: [d?.estado.em, h?.em, p?.em].filter(Boolean).sort().at(-1) ?? null }
}
