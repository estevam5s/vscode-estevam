import { SITE } from '@/lib/arquivos'
import { ler } from '@/lib/dados'

export const dynamic = 'force-dynamic'
const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const VERBO: Record<string, string> = { instalou: 'Instalei', removeu: 'Removi', atualizou: 'Atualizei', ligou: 'Liguei', desligou: 'Desliguei', configurou: 'Configurei', apagou: 'Apaguei', alterou: 'Alterei' }
export async function GET() {
  const d = await ler().catch(() => null)
  const itens = (d?.mudancas ?? []).slice(0, 60).map((m) => { const t = `${VERBO[m.tipo]} ${m.nome}`, x = [m.de && `antes ${m.de}`, m.para && `agora ${m.para}`].filter(Boolean).join(', '); return `<item><title>${esc(t)}</title><description>${esc(x || t)}</description><link>${SITE}/mudancas</link><guid isPermaLink="false">${esc(`${m.em}-${m.tipo}-${m.alvo}-${m.nome}`)}</guid><pubDate>${new Date(m.em).toUTCString()}</pubDate></item>` }).join('')
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>VS Code de Estevam Souza</title><link>${SITE}</link><description>O que mudou no meu editor</description><language>pt-BR</language>${itens}</channel></rss>`, { headers: { 'content-type': 'application/rss+xml; charset=utf-8', 'cache-control': 'public, max-age=300, s-maxage=300' } })
}
