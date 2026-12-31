'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Archive, Blocks, BookMarked, ChevronDown, Clock, Command, FileCode, FolderGit2, Layers, PackageCheck, Plug, FileJson, Files, GitBranch, House, Palette, Search, SquareTerminal, X } from 'lucide-react'
import type { Item } from '@/lib/arquivos'
import { Icone } from './Icone'
import { Paleta } from './Paleta'

type Ext = { id: string; nome: string; autor: string; descricao: string; desativada: boolean; icone: boolean }
type Props = { children: ReactNode; itens: Item[]; extensoes: Ext[]; configuracoes: { chave: string; valor: string }[]; hash: string | null; em: string | null; tema: string; versao: string; projetos: { nome: string; url: string | null }[]; horas: string | null }
type Painel = 'arquivos' | 'busca' | 'extensoes'

const PAG: Record<string, typeof Files> = { Projetos: FolderGit2, Stack: Layers, 'Horas programando': Clock, GitHub: BookMarked, 'Extensões que publiquei': PackageCheck, 'Cópias de segurança': Archive, 'Integrações': Plug }
const desenho = (t: string) => PAG[t] ?? (t === 'tema.json' ? Palette : t.endsWith('.sh') ? SquareTerminal : t.endsWith('.json') ? FileJson : t === 'Início' ? House : t === 'Mudanças' ? GitBranch : t.endsWith('.code-snippets') ? FileCode : Blocks)
const bate = (q: string, ...t: string[]) => t.join(' ').toLowerCase().includes(q.trim().toLowerCase())

function passou(em: string, agora: number) {
  const m = Math.max(0, Math.round((agora - Date.parse(em)) / 60000))
  if (m < 1) return 'agora'
  if (m < 60) return `há ${m} min`
  if (m < 1440) return `há ${Math.round(m / 60)} h`
  const d = Math.round(m / 1440)
  return d === 1 ? 'há 1 dia' : `há ${d} dias`
}

export function Moldura({ children, itens, extensoes, configuracoes, hash, em, tema, versao, projetos, horas }: Props) {
  const rota = decodeURIComponent(usePathname()), router = useRouter()
  const [painel, setPainel] = useState<Painel>('arquivos')
  const [aberto, setAberto] = useState(true)
  const [abas, setAbas] = useState<string[]>([])
  const [busca, setBusca] = useState('')
  const [filtro, setFiltro] = useState('')
  const [agora, setAgora] = useState(0)
  const [aviso, setAviso] = useState('')
  const campo = useRef<HTMLInputElement>(null), pedido = useRef<string | null>(null)

  const nomes = useMemo(() => new Map<string, string>([['/', 'Início'], ['/mudancas', 'Mudanças'], ...itens.map((i) => [decodeURIComponent(i.href), i.titulo] as [string, string]), ...extensoes.map((e) => ['/extensoes/' + e.id, e.nome] as [string, string])]), [itens, extensoes])

  useEffect(() => { if (nomes.has(rota)) setAbas((a) => (a.includes(rota) ? a : [...a, rota])) }, [rota, nomes])
  useEffect(() => { if (matchMedia('(max-width: 760px)').matches) setAberto(false) }, [rota])
  useEffect(() => { if (rota.startsWith('/extensoes/')) setPainel('extensoes') }, []) // eslint-disable-line

  // Pergunta de tempos em tempos se o VS Code mudou; se mudou, refaz a página sem recarregar.
  useEffect(() => {
    let vivo = true
    const ver = async () => {
      setAgora(Date.now())
      if (document.hidden) return
      const r = await fetch('/api/estado').then((x) => x.json()).catch(() => null)
      if (vivo && r?.hash && r.hash !== hash && r.hash !== pedido.current) { pedido.current = r.hash; setAviso('Chegaram dados novos. Página atualizada.'); router.refresh(); setTimeout(() => vivo && setAviso(''), 6000) }
    }
    ver()
    const t = setInterval(ver, 10000)
    document.addEventListener('visibilitychange', ver)
    return () => { vivo = false; clearInterval(t); document.removeEventListener('visibilitychange', ver) }
  }, [hash, router])

  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => { if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'p' && !ev.shiftKey) { ev.preventDefault(); setPainel('busca'); setAberto(true); setTimeout(() => campo.current?.focus(), 30) } }
    addEventListener('keydown', tecla)
    return () => removeEventListener('keydown', tecla)
  }, [])

  const trocar = (p: Painel) => { if (painel === p && aberto) setAberto(false); else { setPainel(p); setAberto(true) } }
  const fechar = (r: string) => { const i = abas.indexOf(r), resto = abas.filter((a) => a !== r); setAbas(resto); if (r === rota) router.push(resto[Math.max(0, i - 1)] ?? '/') }
  const linha = (href: string, titulo: string) => { const I = desenho(titulo); return <Link key={href} href={href} className="arquivo" aria-current={decodeURIComponent(href) === rota ? 'page' : undefined}><I size={16} aria-hidden /><span>{titulo}</span></Link> }
  const grupos = [...new Set(itens.map((i) => i.grupo))]
  const cartao = (e: Ext) => (
    <Link key={e.id} href={'/extensoes/' + e.id} className="ext" aria-current={rota === '/extensoes/' + e.id ? 'page' : undefined} data-fora={e.desativada || undefined}>
      <Icone id={e.id} nome={e.nome} tam={40} tem={e.icone} />
      <span><b>{e.nome}</b><i>{e.descricao}</i><small>{e.autor}{e.desativada && ', desativada'}</small></span>
    </Link>
  )
  const achadas = busca.trim() ? extensoes.filter((e) => bate(busca, e.nome, e.id, e.descricao)) : []
  const chaves = busca.trim() ? configuracoes.filter((c) => bate(busca, c.chave, c.valor)) : []
  const projs = busca.trim() ? projetos.filter((p) => bate(busca, p.nome)) : []
  const acoes = useMemo(() => [{ nome: 'Início', nota: 'Página', href: '/' }, { nome: 'Mudanças', nota: 'Página', href: '/mudancas' }, ...itens.map((i) => ({ nome: i.titulo, nota: i.grupo, href: i.href })), ...projetos.filter((p) => p.url).map((p) => ({ nome: p.nome, nota: 'Abrir projeto', href: p.url! })), ...extensoes.map((e) => ({ nome: e.nome, nota: 'Extensão', href: '/extensoes/' + e.id }))], [itens, projetos, extensoes])
  const arqs = busca.trim() ? itens.filter((i) => bate(busca, i.titulo)) : []

  return (
    <div className="janela" data-aberto={aberto || undefined}>
      <a className="pular" href="#conteudo">Ir para o conteúdo</a>
      <header className="topo"><Link href="/" className="marca"><img src="/icone.svg" alt="" width={24} height={24} />VS Code de Estevam Souza</Link><button type="button" onClick={() => { setPainel('busca'); setAberto(true); setTimeout(() => campo.current?.focus(), 30) }}><Search size={14} aria-hidden />Buscar arquivo, projeto ou extensão</button><button type="button" className="abre-paleta" aria-label="Abrir a paleta de comandos" title="Paleta de comandos (Ctrl ou Cmd, Shift e P)" onClick={() => dispatchEvent(new Event('abrir-paleta'))}><Command size={16} aria-hidden /></button></header>
      <Paleta acoes={acoes} />
      <nav className="barra" aria-label="Painéis">
        <button type="button" aria-pressed={painel === 'arquivos' && aberto} aria-label="Arquivos" title="Arquivos" onClick={() => trocar('arquivos')}><Files size={24} strokeWidth={1.5} /></button>
        <button type="button" aria-pressed={painel === 'busca' && aberto} aria-label="Busca" title="Busca" onClick={() => trocar('busca')}><Search size={24} strokeWidth={1.5} /></button>
        <button type="button" aria-pressed={painel === 'extensoes' && aberto} aria-label="Extensões" title="Extensões" onClick={() => trocar('extensoes')}><Blocks size={24} strokeWidth={1.5} /></button>
        <Link href="/mudancas" aria-label="Mudanças" title="Mudanças" aria-current={rota === '/mudancas' ? 'page' : undefined}><GitBranch size={24} strokeWidth={1.5} /></Link>
        <Link href="/projetos" aria-label="Projetos" title="Projetos" aria-current={rota === '/projetos' ? 'page' : undefined}><FolderGit2 size={24} strokeWidth={1.5} /></Link>
        <Link href="/horas" aria-label="Horas programando" title="Horas programando" aria-current={rota === '/horas' ? 'page' : undefined}><Clock size={24} strokeWidth={1.5} /></Link>
      </nav>
      {aberto && <aside className="lado" aria-label={painel === 'arquivos' ? 'Arquivos' : painel === 'busca' ? 'Busca' : 'Extensões'}>
        {painel === 'arquivos' && <>
          <h2>Explorador</h2>
          {linha('/', 'Início')}{linha('/mudancas', 'Mudanças')}
          {grupos.map((g) => <details key={g} open><summary><ChevronDown size={16} aria-hidden />{g}</summary>{itens.filter((i) => i.grupo === g).map((i) => linha(i.href, i.titulo))}</details>)}
        </>}
        {painel === 'busca' && <>
          <h2>Busca</h2>
          <input ref={campo} type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Ex.: prettier, terminal" aria-label="Buscar em tudo" />
          {busca.trim() && !arqs.length && !achadas.length && !chaves.length && !projs.length && <p className="nada">Nada encontrado para "{busca}".</p>}
          {arqs.length > 0 && <><h3>Arquivos</h3>{arqs.map((i) => linha(i.href, i.titulo))}</>}
          {projs.length > 0 && <><h3>Projetos</h3>{projs.map((p) => p.url ? <a key={p.nome} href={p.url} target="_blank" rel="noreferrer" className="arquivo"><FolderGit2 size={16} aria-hidden /><span>{p.nome}</span></a> : <Link key={p.nome} href="/projetos" className="arquivo"><FolderGit2 size={16} aria-hidden /><span>{p.nome}</span></Link>)}</>}
          {chaves.length > 0 && <><h3>Configurações</h3>{chaves.map((c) => <Link key={c.chave} href="/vscode/settings" className="chave"><b>{c.chave}</b><i>{c.valor}</i></Link>)}</>}
          {achadas.length > 0 && <><h3>Extensões</h3>{achadas.map(cartao)}</>}
        </>}
        {painel === 'extensoes' && <>
          <h2>Extensões <em>{extensoes.length}</em></h2>
          <input type="search" value={filtro} onChange={(e) => setFiltro(e.target.value)} placeholder="Filtrar as instaladas" aria-label="Filtrar extensões" />
          {extensoes.filter((e) => bate(filtro, e.nome, e.id, e.descricao, e.autor)).map(cartao)}
        </>}
      </aside>}
      {aberto && <button type="button" className="veu" aria-label="Fechar painel" onClick={() => setAberto(false)} />}
      <div className="centro">
        <div className="abas" role="navigation" aria-label="Abas abertas">
          {abas.filter((a) => nomes.has(a)).map((a) => { const t = nomes.get(a)!, I = desenho(t); return (
            <div key={a} className="aba" data-ativa={a === rota || undefined}><Link href={a}><I size={15} aria-hidden />{t}</Link><button type="button" aria-label={`Fechar ${t}`} onClick={() => fechar(a)}><X size={14} /></button></div>
          ) })}
        </div>
        <main id="conteudo" tabIndex={-1}>{children}</main>
      </div>
      <footer className="rodape">
        <span className="vivo" role="status">{aviso || (em ? <>Atualizado {agora ? passou(em, agora) : ''}</> : 'Aguardando o primeiro envio')}</span>
        {horas && <Link className="some" href="/horas">{horas} programando</Link>}<span className="some">{extensoes.length} extensões</span><span className="some">{tema}</span><span className="some">VS Code {versao}</span>
        <Link href="/legal">Documentos</Link>
        <a href="https://github.com/estevam5s" rel="noreferrer" target="_blank">GitHub</a>
        <a className="some" href="https://github.com/diego3g/faladev" rel="noreferrer" target="_blank">Inspirado no fala.dev, de Diego Fernandes</a>
      </footer>
    </div>
  )
}
