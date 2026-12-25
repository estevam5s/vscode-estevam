import type { Dados, Estado } from './dados'
import { perfil } from './perfil.mjs'

export const SITE = 'https://vscode-estevam.vercel.app'
const j = (v: unknown) => JSON.stringify(v, null, 2)
export const instalador = (e: Estado) => ['#!/bin/sh', '# Instala no seu VS Code as mesmas extensões do meu.', ...e.extensoes.filter((x) => x.loja).map((x) => `code --install-extension ${x.id}`)].join('\n')

type Arquivo = { titulo: string; lingua: 'jsonc' | 'shellscript'; texto: (e: Estado) => string | null; nota: string }
export const ARQUIVOS: Record<string, Arquivo> = {
  settings: { titulo: 'settings.json', lingua: 'jsonc', texto: (e) => j(e.settings), nota: 'Configurações do usuário' },
  keybindings: { titulo: 'keybindings.json', lingua: 'jsonc', texto: (e) => j(e.keybindings), nota: 'Atalhos de teclado' },
  extensions: { titulo: 'extensions.json', lingua: 'jsonc', texto: (e) => j({ recommendations: e.extensoes.map((x) => x.id) }), nota: 'Extensões instaladas' },
  tasks: { titulo: 'tasks.json', lingua: 'jsonc', texto: (e) => (e.tasks ? j(e.tasks) : null), nota: 'Tarefas' },
  tema: { titulo: 'tema.json', lingua: 'jsonc', texto: (e) => j({ name: e.tema.nome, type: e.tema.claro ? 'light' : 'dark', colors: e.tema.colors }), nota: 'Cores do tema em uso' },
  perfil: { titulo: 'estevam.code-profile', lingua: 'jsonc', texto: (e) => j(perfil(e)), nota: 'Perfil para importar no VS Code: Perfis, Importar perfil' },
  instalar: { titulo: 'instalar.sh', lingua: 'shellscript', texto: instalador, nota: 'Instala as mesmas extensões' },
}

export const PAGINAS = [
  { href: '/projetos', titulo: 'Projetos', grupo: 'Trabalho' }, { href: '/stack', titulo: 'Stack', grupo: 'Trabalho' }, { href: '/horas', titulo: 'Horas programando', grupo: 'Trabalho' },
  { href: '/github', titulo: 'GitHub', grupo: 'Trabalho' }, { href: '/publicadas', titulo: 'Extensões que publiquei', grupo: 'Trabalho' },
  { href: '/copias', titulo: 'Cópias de segurança', grupo: 'Dados' }, { href: '/integracoes', titulo: 'Integrações', grupo: 'Dados' },
]
export type Item = { href: string; titulo: string; grupo: string }
export function itens(d: Dados | null): Item[] {
  if (!d) return PAGINAS
  const e = d.estado
  return [
    ...PAGINAS,
    ...Object.entries(ARQUIVOS).filter(([, a]) => a.texto(e) !== null).map(([k, a]) => ({ href: '/vscode/' + k, titulo: a.titulo, grupo: 'User' })),
    ...Object.keys(e.snippets).map((n) => ({ href: '/vscode/snippets/' + encodeURIComponent(n), titulo: n, grupo: 'snippets' })),
  ]
}

export const icone = (id: string) => { const [p, ...n] = id.split('.'); return `https://${p}.gallery.vsassets.io/_apis/public/gallery/publisher/${p}/extension/${n.join('.')}/latest/assetbyname/Microsoft.VisualStudio.Services.Icons.Default` }
export const loja = (id: string) => 'https://marketplace.visualstudio.com/items?itemName=' + id
export const dia = (s: string) => new Date(s).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo' })
export const hora = (s: string) => new Date(s).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' })
export const numero = (n: number, casas = 0) => n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas })
export const emHoras = (min: number) => (min < 60 ? `${Math.round(min)} min` : `${numero(min / 60, min < 600 ? 1 : 0)} h`)
export const tamanho = (b: number) => (b < 1024 ? `${b} B` : b < 1048576 ? `${numero(b / 1024)} KB` : `${numero(b / 1048576, 1)} MB`)
