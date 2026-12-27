import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { corpo, docLegal, LEGAL } from '@/lib/legal.mjs'

type P = { params: Promise<{ slug: string }> }
export const generateStaticParams = () => LEGAL.map(({ slug }) => ({ slug }))
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const d = docLegal((await params).slug)
  return d ? { title: d.titulo, description: d.resumo, alternates: { canonical: '/legal/' + d.slug } } : {}
}
export default async function Documento({ params }: P) {
  const d = docLegal((await params).slug)
  if (!d) notFound()
  return <div className="lg" dangerouslySetInnerHTML={{ __html: await corpo(d) }} />
}
