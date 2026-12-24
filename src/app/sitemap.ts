import { itens, SITE } from '@/lib/arquivos'
import { ler } from '@/lib/dados'
export default async function mapa() { const d = await ler(); return ['/', '/mudancas', ...itens(d).map((i) => i.href), ...(d?.estado.extensoes ?? []).map((e) => '/extensoes/' + e.id)].map((r) => ({ url: SITE + r, lastModified: d?.estado.em })) }
