import { itens, SITE } from '@/lib/arquivos'
import { LEGAL_LINKS } from '@/lib/legal.mjs'
import { ler } from '@/lib/dados'
export default async function mapa() { const d = await ler(); return ['/', '/mudancas', '/legal', ...LEGAL_LINKS.map(([h]) => h), ...itens(d).map((i) => i.href), ...(d?.estado.extensoes ?? []).map((e) => '/extensoes/' + e.id)].map((r) => ({ url: SITE + r, lastModified: d?.estado.em })) }
