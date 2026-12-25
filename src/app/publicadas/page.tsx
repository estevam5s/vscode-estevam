import type { Metadata } from 'next'
import { Icone } from '@/comp/Icone'
import { Numeros, Vazio } from '@/comp/Graficos'
import { dia, loja, numero } from '@/lib/arquivos'
import { lerParte } from '@/lib/dados'

export const metadata: Metadata = { title: 'Extensões que publiquei', description: 'Extensões do VS Code publicadas por Estevam Souza no Marketplace.' }
export default async function Pagina() {
  const p = await lerParte('portfolio'), e = p?.extensoes
  if (!p || !e?.length) return <Vazio titulo="Extensões que publiquei" />
  return <div className="texto"><h1>Extensões que publiquei</h1><p className="abre">Estão no <a href="https://marketplace.visualstudio.com/publishers/EstevamSouza" target="_blank" rel="noreferrer">Marketplace do VS Code</a>, da mais instalada para a menos.</p>
    <Numeros itens={[['Extensões', numero(e.length)], ['Instalações somadas', numero(e.reduce((s, x) => s + x.instalacoes, 0))], ['Primeira publicação', dia(e.map((x) => x.publicada).sort()[0])]]} />
    <ul className="publicadas">{e.map((x) => <li key={x.id}><Icone id={x.id} nome={x.nome} tam={44} tem /><div><a href={loja(x.id)} target="_blank" rel="noreferrer">{x.nome}</a><p>{x.descricao}</p><small>Versão {x.versao}, atualizada em {dia(x.atualizada)}{x.nota !== null && `, nota ${numero(x.nota, 1)} em ${x.avaliacoes} ${x.avaliacoes === 1 ? 'avaliação' : 'avaliações'}`}</small></div><b>{numero(x.instalacoes)}<small>instalações</small></b></li>)}</ul></div>
}
