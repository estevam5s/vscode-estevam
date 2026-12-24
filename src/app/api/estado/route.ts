import { ler } from '@/lib/dados'

export const dynamic = 'force-dynamic'
export async function GET() {
  const d = await ler().catch(() => null)
  return Response.json({ hash: d?.estado.hash ?? null, em: d?.estado.em ?? null }, { headers: { 'cache-control': 'public, max-age=0, s-maxage=5' } })
}
