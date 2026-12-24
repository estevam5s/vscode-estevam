import Link from 'next/link'
import type { Mudanca } from '@/lib/dados'
import { dia, hora } from '@/lib/arquivos'

const FRASE: Record<Mudanca['tipo'], string> = { instalou: 'Instalou', removeu: 'Removeu', atualizou: 'Atualizou', ligou: 'Ativou', desligou: 'Desativou', configurou: 'Configurou', apagou: 'Apagou', alterou: 'Alterou' }
const COR: Partial<Record<Mudanca['tipo'], string>> = { instalou: 'mais', ligou: 'mais', removeu: 'menos', apagou: 'menos', desligou: 'menos' }

export function Lista({ mudancas, extensoes }: { mudancas: Mudanca[]; extensoes: Set<string> }) {
  const dias = [...new Set(mudancas.map((m) => dia(m.em)))]
  return <>{dias.map((d) => <section key={d} className="dia"><h2>{d}</h2><ul>{mudancas.filter((m) => dia(m.em) === d).map((m, i) => (
    <li key={i}><time dateTime={m.em}>{hora(m.em)}</time><span className={COR[m.tipo] ?? 'muda'}>{FRASE[m.tipo]}</span>
      <span>{extensoes.has(m.alvo) ? <Link href={'/extensoes/' + m.alvo}>{m.nome}</Link> : <b>{m.nome}</b>}{(m.de || m.para) && <code>{m.de && m.para ? `${m.de} → ${m.para}` : m.para ?? m.de}</code>}</span></li>
  ))}</ul></section>)}</>
}
