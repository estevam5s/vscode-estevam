import type { Metadata } from 'next'
import { Vazio } from '@/comp/Graficos'
import { Projetos } from '@/comp/Projetos'
import { dia } from '@/lib/arquivos'
import { lerParte } from '@/lib/dados'

export const metadata: Metadata = { title: 'Projetos', description: 'Sistemas, linguagens e sites feitos por Estevam Souza, com endereço e tecnologias.' }
export default async function Pagina() {
  const p = await lerParte('portfolio')
  if (!p) return <Vazio titulo="Projetos" />
  return <div className="texto largo"><h1>Projetos</h1><p className="abre">Os {p.projetos.length} sistemas que mantenho, lidos do meu portal. As tecnologias vêm do código de cada um.</p><Projetos projetos={p.projetos} /><p className="fonte">Lista atualizada em {dia(p.em!)}.</p></div>
}
