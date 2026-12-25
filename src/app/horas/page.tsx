import type { Metadata } from 'next'
import { Barras, Calendario, Colunas, Numeros, Relogio, Vazio } from '@/comp/Graficos'
import { dia, emHoras, hora, numero } from '@/lib/arquivos'
import { lerParte } from '@/lib/dados'
import { calcular, hojeSP } from '@/lib/horas'

export const revalidate = 1800
export const metadata: Metadata = { title: 'Horas programando', description: 'Total de horas programando, por mês, dia, horário e linguagem.' }
const longa = (d: string) => dia(d + 'T12:00:00Z')
export default async function Pagina() {
  const h = await lerParte('horas')
  if (!h) return <Vazio titulo="Horas programando" />
  const c = calcular(h), hoje = hojeSP()
  return <div className="texto"><h1>{numero(h.total / 60)} horas programando</h1>
    <p className="abre">Total estimado desde {h.desde && longa(h.desde)}{h.ultima && <>. Última atividade em {dia(h.ultima)}, às {hora(h.ultima)}</>}.</p>
    <Numeros itens={[['Hoje', emHoras(c.hoje)], ['Últimos 7 dias', emHoras(c.semana)], ['Últimos 30 dias', emHoras(c.mes)], ['Média por dia ativo', emHoras(c.media)], ['Dias com atividade', numero(c.diasAtivos)], ['Maior sequência', `${c.maior} dias`, `agora em ${c.atual}`]]} />
    <h2>Por mês</h2>
    <Colunas rotulo="Horas por mês" itens={c.meses.map((m) => ({ nome: m.nome, valor: m.min, texto: m.min ? numero(m.min / 60) : '', dica: `${m.nome} de ${m.ano}: ${emHoras(m.min)}` }))} />
    <h2>Dia a dia, no último ano</h2>
    <Calendario rotulo="Horas por dia no último ano" valores={h.dias} ate={hoje} dica={(v, d) => `${longa(d)}: ${v ? emHoras(v) : 'sem atividade'}`} />
    <h2>Em que horário</h2>
    <Relogio grade={h.grade} dica={(v, d, x) => `${d}, ${x}h: ${emHoras(v)}`} />
    <h2>Por linguagem, no editor</h2>
    <Barras rotulo="Horas por linguagem" itens={c.linguagens.slice(0, 12).map(([l, m]) => ({ nome: l, valor: m, texto: emHoras(m) }))} />
    <h2>Como a conta é feita</h2>
    <p>É uma estimativa, não um cronômetro. Ela usa {numero(h.fontes.salvamentos)} marcas de salvamento no VS Code e {numero(h.fontes.commits)} de commits meus. Quando duas marcas ficam a até {h.regra.pausa} minutos uma da outra, o intervalo conta como trabalho. Depois de uma pausa maior começa outro período, e a primeira marca dele vale {h.regra.inicio} minutos.</p>
    <p>O histórico do editor começa em fevereiro de 2026. Antes disso só há commits, por isso os meses mais antigos aparecem menores do que foram. As linguagens consideram só o que foi salvo no editor. Documentação em Markdown também entra na conta. Repositórios com datas criadas por ferramenta ficam de fora.</p>
    <details className="tabela"><summary>Ver os meses em tabela</summary><table><thead><tr><th>Mês</th><th>Horas</th></tr></thead><tbody>{c.meses.map((m) => <tr key={m.mes}><td>{m.nome} de {m.ano}</td><td>{numero(m.min / 60, 1)}</td></tr>)}</tbody></table></details></div>
}
