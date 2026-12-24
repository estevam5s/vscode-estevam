import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Codigo } from '@/comp/Codigo'
import { ler } from '@/lib/dados'

type P = { params: Promise<{ nome: string }> }
export const generateStaticParams = () => []
export async function generateMetadata({ params }: P): Promise<Metadata> { return { title: decodeURIComponent((await params).nome) } }
export default async function Snippet({ params }: P) {
  const nome = decodeURIComponent((await params).nome), d = await ler()
  if (!d || !Object.hasOwn(d.estado.snippets, nome)) notFound()
  return <><h1 className="oculto">{nome}</h1><Codigo texto={JSON.stringify(d.estado.snippets[nome], null, 2)} lingua="jsonc" tema={d.estado.tema} nome={nome} nota="Trechos de código" /></>
}
