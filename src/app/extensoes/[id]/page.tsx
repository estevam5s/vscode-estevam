import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Copiar } from '@/comp/Copiar'
import { Icone } from '@/comp/Icone'
import { dia, loja } from '@/lib/arquivos'
import { ler } from '@/lib/dados'

const NOMES: Record<string, [string, string]> = { commands: ['comando', 'comandos'], configuration: ['configuração', 'configurações'], languages: ['linguagem', 'linguagens'], themes: ['tema de cor', 'temas de cor'], iconThemes: ['tema de ícones', 'temas de ícones'], productIconThemes: ['tema de ícones do editor', 'temas de ícones do editor'], snippets: ['conjunto de snippets', 'conjuntos de snippets'], keybindings: ['atalho', 'atalhos'], debuggers: ['depurador', 'depuradores'], grammars: ['gramática', 'gramáticas'], customEditors: ['visualizador', 'visualizadores'] }
type P = { params: Promise<{ id: string }> }
const achar = async (p: P['params']) => { const { id } = await p, d = await ler(); return { d, e: d?.estado.extensoes.find((x) => x.id.toLowerCase() === decodeURIComponent(id).toLowerCase()) } }
export const generateStaticParams = () => []
export async function generateMetadata({ params }: P): Promise<Metadata> { const { e } = await achar(params); return { title: e?.nome ?? 'Extensão', description: e?.descricao } }

export default async function Pagina({ params }: P) {
  const { d, e } = await achar(params)
  if (!e || !d) notFound()
  const comando = `code --install-extension ${e.id}`
  const prefixo = e.id.split('.')[1].toLowerCase().replace(/^vscode-/, '')
  const minhas = Object.entries(d.estado.settings).filter(([k, v]) => k.toLowerCase().startsWith(prefixo + '.') || JSON.stringify(v).toLowerCase().includes(e.id.toLowerCase()))
  const traz = Object.entries(e.contribui).filter(([k]) => NOMES[k]).map(([k, n]) => `${n} ${NOMES[k][n === 1 ? 0 : 1]}`)
  return (
    <div className="texto ficha">
      <header><Icone id={e.id} nome={e.nome} tam={96} tem={e.icone} /><div><h1>{e.nome}</h1><p>{e.descricao}</p>
        <div className="acoes">{e.loja && <a className="botao" href={loja(e.id)} target="_blank" rel="noreferrer">Abrir na loja</a>}<Copiar texto={comando} rotulo="Copiar comando" /></div></div></header>
      <dl className="fatos">
        <div><dt>Autor</dt><dd>{e.autor}</dd></div><div><dt>Versão</dt><dd>{e.versao}{e.previa && ' (prévia)'}</dd></div>
        {e.instalada && <div><dt>Instalada ou atualizada em</dt><dd>{dia(e.instalada)}</dd></div>}
        <div><dt>Situação</dt><dd>{e.desativada ? 'Desativada' : 'Ativa'}{e.fixada && ', versão fixada'}</dd></div>
        <div><dt>Identificador</dt><dd>{e.id}</dd></div>{e.categorias.length > 0 && <div><dt>Categorias</dt><dd>{e.categorias.join(', ')}</dd></div>}
      </dl>
      {traz.length > 0 && <><h2>O que ela acrescenta</h2><ul className="traz">{traz.map((t) => <li key={t}>{t}</li>)}</ul></>}
      {minhas.length > 0 && <><h2>Onde aparece nas minhas configurações</h2><pre className="bloco">{minhas.map(([k, v]) => `"${k}": ${JSON.stringify(v, null, 2)}`).join(',\n')}</pre></>}
    </div>
  )
}
