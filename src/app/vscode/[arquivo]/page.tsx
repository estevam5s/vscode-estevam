import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Codigo } from '@/comp/Codigo'
import { ARQUIVOS } from '@/lib/arquivos'
import { ler } from '@/lib/dados'

type P = { params: Promise<{ arquivo: string }> }
export const generateStaticParams = () => Object.keys(ARQUIVOS).map((arquivo) => ({ arquivo }))
export async function generateMetadata({ params }: P): Promise<Metadata> { const a = (await params).arquivo; return { title: Object.hasOwn(ARQUIVOS, a) ? ARQUIVOS[a].titulo : 'Arquivo' } }
export default async function Arquivo({ params }: P) {
  const { arquivo } = await params, d = await ler()
  const a = Object.hasOwn(ARQUIVOS, arquivo) ? ARQUIVOS[arquivo] : null, texto = a && d ? a.texto(d.estado) : null
  if (!a || texto === null) notFound()
  return <><h1 className="oculto">{a.titulo}</h1><Codigo texto={texto} lingua={a.lingua} tema={d!.estado.tema} nome={a.titulo} nota={a.nota} /></>
}
