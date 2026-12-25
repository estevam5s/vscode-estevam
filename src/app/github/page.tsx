import type { Metadata } from 'next'
import { Calendario, Numeros, Vazio } from '@/comp/Graficos'
import { dia, numero } from '@/lib/arquivos'
import { lerParte } from '@/lib/dados'

export const metadata: Metadata = { title: 'GitHub', description: 'Contribuições e repositórios públicos de Estevam Souza no GitHub.' }
export default async function Pagina() {
  const p = await lerParte('portfolio'), g = p?.github
  if (!p || !g) return <Vazio titulo="GitHub" />
  return <div className="texto"><h1>GitHub</h1><p className="abre">Lido do perfil público <a href={'https://github.com/' + g.usuario} target="_blank" rel="noreferrer">github.com/{g.usuario}</a>. A maior parte dos meus projetos fica em repositórios privados e não aparece nesta conta.</p>
    <Numeros itens={[['Contribuições visíveis no ano', numero(g.contribuicoes)], ['Repositórios públicos', numero(g.repositorios)], ['Seguidores', numero(g.seguidores)], ['No GitHub desde', g.desde.slice(0, 4)]]} />
    <h2>Contribuições no último ano</h2>
    <Calendario rotulo="Contribuições por dia no último ano" valores={Object.fromEntries(g.calendario.map((d) => [d.dia, d.n]))} ate={g.calendario.at(-1)!.dia} dica={(v, d) => `${dia(d + 'T12:00:00Z')}: ${v === 1 ? '1 contribuição' : `${v} contribuições`}`} />
    <h2>Repositórios públicos</h2>
    <ul className="repos">{g.repos.map((r) => <li key={r.nome}><a href={r.url} target="_blank" rel="noreferrer">{r.nome}</a>{r.descricao && <p>{r.descricao}</p>}<small>{[r.linguagem, r.estrelas > 0 && `${r.estrelas} ${r.estrelas === 1 ? 'estrela' : 'estrelas'}`, `atualizado em ${dia(r.atualizado)}`].filter(Boolean).join(', ')}</small></li>)}</ul>
    <p className="fonte">Atualizado em {dia(p.em!)}.</p></div>
}
