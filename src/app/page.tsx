import type { Metadata } from 'next'
import Link from 'next/link'
import { Icone } from '@/comp/Icone'
import { Lista } from '@/comp/Lista'
import { Numeros } from '@/comp/Graficos'
import { dia, emHoras, hora, numero } from '@/lib/arquivos'
import { ler, lerParte } from '@/lib/dados'
import { calcular } from '@/lib/horas'

export const metadata: Metadata = { alternates: { canonical: '/', types: { 'application/rss+xml': '/mudancas.xml' } } }

export default async function Inicio() {
  const [d, h, p, c] = await Promise.all([ler(), lerParte('horas'), lerParte('portfolio'), lerParte('copia')])
  if (!d) return <div className="texto"><h1>Aguardando o VS Code</h1><p>O computador ainda não enviou a primeira leitura.</p></div>
  const e = d.estado, m = e.editor.maquina, s = e.settings
  const fatos: [string, string, string?][] = [
    ['Tema de cores', e.tema.nome, '/vscode/tema'], ['Ícones', String(s['workbench.iconTheme'] ?? 'padrão'), '/vscode/settings'],
    ['Configurações mudadas', String(Object.keys(s).length), '/vscode/settings'], ['Atalhos próprios', String(e.keybindings.length), '/vscode/keybindings'],
    ['Versão do VS Code', e.editor.versao ?? ''], ['Computador', `${m.chip}, ${m.memoria} GB, macOS ${m.macos}`],
  ]
  const recentes = [...e.extensoes].filter((x) => x.instalada).sort((a, b) => b.instalada!.localeCompare(a.instalada!)).slice(0, 6)
  return (
    <div className="texto inicio">
      <h1>Este é o meu VS Code, como ele está agora</h1>
      <p className="abre">Quando instalo uma extensão ou mudo uma configuração no editor, esta página muda junto. Até as cores daqui vêm do tema que estou usando.</p>
      <Numeros itens={[
        ...(h ? [['Horas programando', <Link key="h" href="/horas">{numero(h.total / 60)}</Link>, `${emHoras(calcular(h).semana)} nos últimos 7 dias`] as [string, React.ReactNode, string]] : []),
        ...(p ? [['Projetos', <Link key="p" href="/projetos">{p.projetos.length}</Link>, 'no ar ou em uso'] as [string, React.ReactNode, string], ['Repositórios lidos', <Link key="s" href="/stack">{p.stack.repositorios}</Link>, 'para montar a stack'] as [string, React.ReactNode, string]] : []),
        ...(p?.extensoes ? [['Extensões publicadas', <Link key="e" href="/publicadas">{p.extensoes.length}</Link>, `${numero(p.extensoes.reduce((s, x) => s + x.instalacoes, 0))} instalações`] as [string, React.ReactNode, string]] : []),
      ]} />
      <dl className="fatos">{fatos.map(([k, v, h]) => <div key={k}><dt>{k}</dt><dd>{h ? <Link href={h}>{v}</Link> : v}</dd></div>)}</dl>
      <h2>Instaladas ou atualizadas por último</h2>
      <div className="grade">{recentes.map((x) => <Link key={x.id} href={'/extensoes/' + x.id}><Icone id={x.id} nome={x.nome} tam={36} tem={x.icone} /><span><b>{x.nome}</b><i>{x.versao}</i></span></Link>)}</div>
      <p><Link href="/vscode/extensions">Ver a lista das {e.extensoes.length} extensões</Link> ou <Link href="/vscode/instalar">copiar o script que instala todas</Link>.</p>
      {d.mudancas.length > 0 && <><h2>Últimas mudanças</h2><Lista mudancas={d.mudancas.slice(0, 6)} extensoes={new Set(e.extensoes.map((x) => x.id))} /><p><Link href="/mudancas">Ver todas</Link></p></>}
      {p && <><h2>Alguns projetos</h2><ul className="lista-stack">{p.projetos.filter((x) => x.url && x.tipo !== 'Pessoais').slice(0, 8).map((x) => <li key={x.id}><b><a href={x.url!} target="_blank" rel="noreferrer">{x.nome}</a></b><span>{x.descricao}</span></li>)}</ul><p><Link href="/projetos">Ver os {p.projetos.length} projetos</Link></p></>}
      {c && <><h2>Cópia de segurança</h2><p>A última foi em {dia(c.ultima.em)}, às {hora(c.ultima.em)}. <Link href="/copias">Ver como funciona</Link>.</p></>}
      <h2>Ler por MCP</h2>
      <p>Um assistente de IA pode consultar estes dados. O endereço é só de leitura, e há <Link href="/integracoes">outras integrações</Link>:</p>
      <pre className="bloco">claude mcp add --transport http vscode-estevam https://vscode-estevam.vercel.app/api/mcp</pre>
    </div>
  )
}
