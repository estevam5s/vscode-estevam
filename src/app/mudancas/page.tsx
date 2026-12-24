import type { Metadata } from 'next'
import { Lista } from '@/comp/Lista'
import { ler } from '@/lib/dados'

export const metadata: Metadata = { title: 'Mudanças' }
export default async function Mudancas() {
  const d = await ler()
  return <div className="texto"><h1>Mudanças</h1>{d?.mudancas.length ? <Lista mudancas={d.mudancas} extensoes={new Set(d.estado.extensoes.map((x) => x.id))} /> : <p>Nenhuma mudança registrada ainda. A próxima extensão instalada ou configuração alterada aparece aqui.</p>}</div>
}
