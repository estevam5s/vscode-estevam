import type { Metadata } from 'next'
import { indice, RESUMO } from '@/lib/legal.mjs'

export const metadata: Metadata = { title: 'Documentos legais', description: RESUMO, alternates: { canonical: '/legal' } }
export default function Documentos() { return <div className="lg" dangerouslySetInnerHTML={{ __html: indice() }} /> }
