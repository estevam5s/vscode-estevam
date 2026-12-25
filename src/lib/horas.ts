import type { Horas } from './dados'

export const hojeSP = () => new Date().toLocaleDateString('sv', { timeZone: 'America/Sao_Paulo' })
export const somaDia = (d: string, n: number) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10) }
export const semana = (d: string) => new Date(d + 'T12:00:00Z').getUTCDay()
export const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

/** Os números da página de horas, a partir dos minutos por dia. */
export function calcular(h: Horas, hoje = hojeSP()) {
  const ultimos = (n: number) => Array.from({ length: n }, (_, i) => h.dias[somaDia(hoje, -i)] ?? 0).reduce((a, b) => a + b, 0)
  const ativos = Object.keys(h.dias).sort()
  let maior = 0, corrida = 0, antes = ''
  for (const d of ativos) { corrida = antes && somaDia(antes, 1) === d ? corrida + 1 : 1; maior = Math.max(maior, corrida); antes = d }
  let atual = 0
  for (let d = h.dias[hoje] ? hoje : somaDia(hoje, -1); h.dias[d]; d = somaDia(d, -1)) atual++
  const [a, m] = hoje.split('-').map(Number)
  const meses = Array.from({ length: 12 }, (_, i) => { const x = new Date(Date.UTC(a, m - 12 + i, 1)), k = x.toISOString().slice(0, 7); return { mes: k, nome: MESES[x.getUTCMonth()], ano: x.getUTCFullYear(), min: ativos.filter((d) => d.startsWith(k)).reduce((s, d) => s + h.dias[d], 0) } })
  const linguagens = Object.entries(h.linguagens).sort((x, y) => y[1] - x[1])
  return { hoje: h.dias[hoje] ?? 0, semana: ultimos(7), mes: ultimos(30), ano: ultimos(365), diasAtivos: ativos.length, media: ativos.length ? h.total / ativos.length : 0, maior, atual, meses, linguagens }
}
export function resumoHoras(h: Horas) {
  const c = calcular(h), x = (m: number) => Math.round(m / 6) / 10
  return { total_horas: x(h.total), desde: h.desde, ultimos_7_dias: x(c.semana), ultimos_30_dias: x(c.mes), dias_com_atividade: c.diasAtivos, por_mes: Object.fromEntries(c.meses.map((m) => [m.mes, x(m.min)])), por_linguagem: Object.fromEntries(c.linguagens.map(([l, m]) => [l, x(m)])), atualizado: h.em, calculo: `Estimativa por ${h.fontes.salvamentos} salvamentos no editor e ${h.fontes.commits} commits. Marcas com até ${h.regra.pausa} minutos entre si contam como trabalho contínuo; a primeira de cada período vale ${h.regra.inicio} minutos.` }
}
