import type { CSSProperties, ReactNode } from 'react'
import { MESES, semana, somaDia } from '@/lib/horas'

/** Barras deitadas, uma cor só, com o valor escrito ao lado. */
export function Barras({ itens, rotulo }: { itens: { nome: string; valor: number; texto: string; nota?: string }[]; rotulo: string }) {
  const max = Math.max(1, ...itens.map((i) => i.valor))
  return <ul className="barras-h" aria-label={rotulo}>{itens.map((i) => <li key={i.nome}><span>{i.nome}</span><i style={{ '--v': Math.max(0.006, i.valor / max) } as CSSProperties} /><b>{i.texto}</b>{i.nota && <small>{i.nota}</small>}</li>)}</ul>
}
export function Colunas({ itens, rotulo }: { itens: { nome: string; valor: number; texto: string; dica: string }[]; rotulo: string }) {
  const max = Math.max(1, ...itens.map((i) => i.valor))
  return <ul className="colunas" aria-label={rotulo}>{itens.map((i, n) => <li key={n} data-dica={i.dica} tabIndex={0} aria-label={i.dica}><b>{i.texto}</b><i style={{ height: `${(i.valor / max) * 100}%` }} data-zero={!i.valor || undefined} /><span>{i.nome}</span></li>)}</ul>
}
const nivel = (v: number, max: number) => (!v ? 0 : Math.min(4, Math.ceil((v / max) * 4)))
const Escala = () => <p className="escala" aria-hidden>Menos {[0, 1, 2, 3, 4].map((n) => <i key={n} data-n={n} />)} Mais</p>

/** Um quadrado por dia, em semanas, até a data dada. */
export function Calendario({ valores, ate, dica, rotulo }: { valores: Record<string, number>; ate: string; dica: (v: number, dia: string) => string; rotulo: string }) {
  const inicio = somaDia(ate, -364 - semana(somaDia(ate, -364))), dias: string[] = []
  for (let d = inicio; d <= ate; d = somaDia(d, 1)) dias.push(d)
  // O topo da escala é o percentil 90: um único dia fora do comum não apaga os outros.
  const cheios = dias.map((d) => valores[d] ?? 0).filter(Boolean).sort((a, b) => a - b), max = cheios[Math.floor(cheios.length * 0.9)] || 1
  const semanas = Math.ceil(dias.length / 7)
  return <><div className="rola" tabIndex={0} role="img" aria-label={rotulo}><div className="calendario" style={{ gridTemplateColumns: `repeat(${semanas},12px)` }}>
    {Array.from({ length: semanas }, (_, s) => { const d = dias[s * 7], m = d.slice(5, 7), novo = s === 0 ? Number(d.slice(8)) < 20 : m !== dias[(s - 1) * 7].slice(5, 7); return <span key={s} className="mes">{novo ? MESES[Number(m) - 1] : ''}</span> })}
    <div className="quadros">{dias.map((d) => <i key={d} data-n={nivel(valores[d] ?? 0, max)} title={dica(valores[d] ?? 0, d)} />)}</div>
  </div></div><Escala /></>
}
const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
export function Relogio({ grade, dica }: { grade: number[][]; dica: (v: number, d: string, h: number) => string }) {
  const max = Math.max(1, ...grade.flat())
  return <><div className="rola" tabIndex={0} role="img" aria-label="Horas por dia da semana e horário"><div className="relogio">
    {[1, 2, 3, 4, 5, 6, 0].map((d) => <div key={d}><span>{DIAS[d]}</span>{grade[d].map((v, h) => <i key={h} data-n={nivel(v, max)} title={dica(v, DIAS[d], h)} />)}</div>)}
    <div className="horas-pe"><span />{Array.from({ length: 24 }, (_, h) => <em key={h}>{h % 3 ? '' : h + 'h'}</em>)}</div>
  </div></div><Escala /></>
}
export const Numeros = ({ itens }: { itens: [string, ReactNode, string?][] }) => <dl className="numeros">{itens.map(([k, v, n]) => <div key={k}><dt>{k}</dt><dd>{v}</dd>{n && <small>{n}</small>}</div>)}</dl>
export const Vazio = ({ titulo }: { titulo: string }) => <div className="texto"><h1>{titulo}</h1><p>Esta parte ainda não recebeu a primeira leitura. Volte em alguns minutos.</p></div>
