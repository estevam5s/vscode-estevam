import Link from 'next/link'
import { Icone } from '@/comp/Icone'
import { Lista } from '@/comp/Lista'
import { ler } from '@/lib/dados'

export default async function Inicio() {
  const d = await ler()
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
      <dl className="fatos">{fatos.map(([k, v, h]) => <div key={k}><dt>{k}</dt><dd>{h ? <Link href={h}>{v}</Link> : v}</dd></div>)}</dl>
      <h2>Instaladas ou atualizadas por último</h2>
      <div className="grade">{recentes.map((x) => <Link key={x.id} href={'/extensoes/' + x.id}><Icone id={x.id} nome={x.nome} tam={36} tem={x.icone} /><span><b>{x.nome}</b><i>{x.versao}</i></span></Link>)}</div>
      <p><Link href="/vscode/extensions">Ver a lista das {e.extensoes.length} extensões</Link> ou <Link href="/vscode/instalar">copiar o script que instala todas</Link>.</p>
      {d.mudancas.length > 0 && <><h2>Últimas mudanças</h2><Lista mudancas={d.mudancas.slice(0, 6)} extensoes={new Set(e.extensoes.map((x) => x.id))} /><p><Link href="/mudancas">Ver todas</Link></p></>}
      <h2>Ler por MCP</h2>
      <p>Um assistente de IA pode consultar estes dados. O endereço é só de leitura:</p>
      <pre className="bloco">claude mcp add --transport http vscode-estevam https://vscode-estevam.vercel.app/api/mcp</pre>
    </div>
  )
}
