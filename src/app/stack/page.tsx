import type { Metadata } from 'next'
import Link from 'next/link'
import { Barras, Vazio } from '@/comp/Graficos'
import { numero } from '@/lib/arquivos'
import { lerParte } from '@/lib/dados'

export const metadata: Metadata = { title: 'Stack', description: 'Linguagens e ferramentas que uso, contadas no código dos repositórios.' }
const GRUPOS = ['Interface', 'Servidor', 'Dados', 'Integrações', 'Qualidade', 'Publicação']
export default async function Pagina() {
  const p = await lerParte('portfolio')
  if (!p) return <Vazio titulo="Stack" />
  const { linguagens, ferramentas, repositorios } = p.stack, total = linguagens.reduce((s, l) => s + l.bytes, 0)
  const f = (n: number) => `${n} ${n === 1 ? 'repositório' : 'repositórios'}`
  return <div className="texto"><h1>Stack</h1><p className="abre">Nada aqui foi digitado à mão: um programa lê o código de {repositorios} repositórios meus e conta o que cada um usa.</p>
    <h2>Linguagens, por número de repositórios</h2>
    <Barras rotulo="Linguagens por repositórios" itens={[...linguagens].sort((a, b) => b.projetos - a.projetos).map((l) => ({ nome: l.nome, valor: l.projetos, texto: String(l.projetos), nota: `${l.bytes / total < 0.001 ? 'menos de 0,1' : numero((l.bytes / total) * 100, l.bytes / total < 0.01 ? 1 : 0)}% do código` }))} />
    {GRUPOS.map((g) => { const l = ferramentas.filter((x) => x.grupo === g); return l.length > 0 && <section key={g}><h2>{g}</h2><ul className="lista-stack">{l.map((x) => <li key={x.nome}><b>{x.nome}</b><span>{f(x.projetos)}</span></li>)}</ul></section> })}
    <p className="fonte">Não entram bibliotecas copiadas, arquivos gerados e dependências instaladas. Veja também <Link href="/projetos">os projetos</Link> e <Link href="/horas">as horas por linguagem</Link>.</p></div>
}
