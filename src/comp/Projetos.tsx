'use client'
import Image from 'next/image'
import { useMemo, useState } from 'react'
import type { Projeto } from '@/lib/dados'

function Tela({ p }: { p: Projeto }) {
  const [falhou, setFalhou] = useState(!p.imagem)
  return <span className="tela">{falhou ? <span className="sem-tela" aria-hidden>{p.nome.slice(0, 1)}</span> : <Image src={p.imagem!} alt={`Página inicial de ${p.nome}`} width={760} height={475} sizes="(max-width: 760px) 92vw, 384px" onError={() => setFalhou(true)} />}</span>
}
export function Projetos({ projetos }: { projetos: Projeto[] }) {
  const [tipo, setTipo] = useState(''), [busca, setBusca] = useState('')
  const tipos = useMemo(() => { const m = new Map<string, number>(); projetos.forEach((p) => m.set(p.tipo, (m.get(p.tipo) ?? 0) + 1)); return [...m].sort((a, b) => b[1] - a[1]) }, [projetos])
  const limpo = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  const lista = projetos.filter((p) => (!tipo || p.tipo === tipo) && limpo(busca).split(/\s+/).every((t) => limpo(`${p.nome} ${p.descricao} ${p.tecnologias.join(' ')}`).includes(t)))
  const comTela = lista.filter((p) => p.imagem), semTela = lista.filter((p) => !p.imagem)
  return <>
    <div className="filtros"><input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por nome ou tecnologia" aria-label="Buscar projeto" />
      <div role="group" aria-label="Tipo"><button type="button" aria-pressed={!tipo} onClick={() => setTipo('')}>Todos <em>{projetos.length}</em></button>{tipos.map(([t, n]) => <button key={t} type="button" aria-pressed={tipo === t} onClick={() => setTipo(t)}>{t} <em>{n}</em></button>)}</div></div>
    <p className="oculto" role="status">{lista.length} projetos</p>
    {!lista.length && <p>Nenhum projeto com esse filtro.</p>}
    <ul className="projetos">{comTela.map((p) => <li key={p.id}><Tela p={p} />
      <h2>{p.url ? <a href={p.url} target="_blank" rel="noreferrer">{p.nome}</a> : p.nome}</h2><p>{p.descricao}</p>
      {p.tecnologias.length > 0 && <p className="tec">{p.tecnologias.join(', ')}</p>}
      <p className="pe"><span>{p.url && new URL(p.url).host.replace(/^www\./, '')}</span>{p.repo && <a href={p.repo} target="_blank" rel="noreferrer">Código</a>}</p></li>)}</ul>
    {semTela.length > 0 && <><h2>Uso interno ou com acesso restrito</h2><ul className="lista-stack">{semTela.map((p) => <li key={p.id}><b>{p.url ? <a href={p.url} target="_blank" rel="noreferrer">{p.nome}</a> : p.nome}</b><span>{p.descricao}{p.tecnologias.length > 0 && <small className="tec">{p.tecnologias.join(', ')}</small>}</span></li>)}</ul></>}
  </>
}
