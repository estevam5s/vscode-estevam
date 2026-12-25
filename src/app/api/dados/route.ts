import { ler, lerParte } from '@/lib/dados'
import { resumoHoras } from '@/lib/horas'

export const dynamic = 'force-dynamic'
export async function GET() {
  const [d, h, p, c] = await Promise.all([ler().catch(() => null), lerParte('horas'), lerParte('portfolio'), lerParte('copia')]), e = d?.estado
  return Response.json({
    vscode: e && { versao: e.editor.versao, tema: e.tema.nome, atualizado: e.em, extensoes: e.extensoes.map(({ id, nome, versao, desativada }) => ({ id, nome, versao, desativada })) },
    horas: h && resumoHoras(h), projetos: p?.projetos.map(({ id, ...x }) => x) ?? null, stack: p?.stack ?? null,
    github: p?.github && { contribuicoes_visiveis: p.github.contribuicoes, repositorios: p.github.repositorios, seguidores: p.github.seguidores },
    extensoes_publicadas: p?.extensoes ?? null, ultima_copia: c?.ultima.em ?? null,
  }, { headers: { 'cache-control': 'public, max-age=60, s-maxage=300', 'access-control-allow-origin': '*' } })
}
