import { numero } from '@/lib/arquivos'
import { variaveis } from '@/lib/cores'
import { ler, lerParte } from '@/lib/dados'

export const dynamic = 'force-dynamic'
const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
export async function GET() {
  const [d, h, p] = await Promise.all([ler().catch(() => null), lerParte('horas'), lerParte('portfolio')]), c = variaveis(d?.estado.tema)
  const n: [string, string][] = [[h ? numero(h.total / 60) : '…', 'horas programando'], [p ? String(p.projetos.length) : '…', 'projetos'], [d ? String(d.estado.extensoes.length) : '…', 'extensões em uso']]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="150" viewBox="0 0 480 150" role="img" aria-label="VS Code de Estevam Souza"><rect x=".5" y=".5" width="479" height="149" rx="8" fill="${c['--fundo']}" stroke="${c['--linha']}"/><g font-family="Inter,Segoe UI,system-ui,sans-serif" fill="${c['--texto']}"><text x="24" y="36" font-size="14" font-weight="600">VS Code de Estevam Souza</text>${n.map(([v, t], i) => `<text x="${24 + i * 152}" y="86" font-size="30" font-weight="600">${esc(v)}</text><text x="${24 + i * 152}" y="107" font-size="12.5">${t}</text>`).join('')}<text x="24" y="134" font-size="12">Tema ${esc(d?.estado.tema.nome ?? '')}</text></g></svg>`
  return new Response(svg, { headers: { 'content-type': 'image/svg+xml; charset=utf-8', 'cache-control': 'public, max-age=1800, s-maxage=1800', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'" } })
}
