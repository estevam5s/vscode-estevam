import { marca } from '@/lib/dados'

export const dynamic = 'force-dynamic'
export async function GET() {
  const m = await marca().catch(() => ({ marca: null, em: null }))
  return Response.json({ hash: m.marca, em: m.em }, { headers: { 'cache-control': 'public, max-age=0, s-maxage=5' } })
}
