'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

type Acao = { nome: string; nota: string; href: string }
/** Paleta de comandos, como a do VS Code: Ctrl ou Cmd, Shift e P. */
export function Paleta({ acoes }: { acoes: Acao[] }) {
  const caixa = useRef<HTMLDialogElement>(null), router = useRouter(), [q, setQ] = useState(''), [i, setI] = useState(0)
  useEffect(() => {
    const abrir = () => { setQ(''); setI(0); if (!caixa.current?.open) caixa.current?.showModal() }
    const tecla = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'p') { e.preventDefault(); abrir() } }
    addEventListener('keydown', tecla); addEventListener('abrir-paleta', abrir)
    return () => { removeEventListener('keydown', tecla); removeEventListener('abrir-paleta', abrir) }
  }, [])
  const limpo = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  const lista = acoes.filter((a) => limpo(q).split(/\s+/).every((t) => limpo(a.nome + ' ' + a.nota).includes(t))).slice(0, 40), sel = Math.min(i, lista.length - 1)
  const ir = (a?: Acao) => { if (!a) return; caixa.current?.close(); if (a.href.startsWith('/')) router.push(a.href); else window.open(a.href, '_blank', 'noreferrer') }
  return <dialog ref={caixa} className="paleta" aria-label="Paleta de comandos" onClick={(e) => { if (e.target === caixa.current) caixa.current?.close() }}>
    <input value={q} onChange={(e) => { setQ(e.target.value); setI(0) }} placeholder="Ir para uma página, projeto ou extensão" aria-label="Comando" role="combobox" aria-expanded aria-controls="paleta-lista" aria-activedescendant={lista[sel] ? 'pal-' + sel : undefined}
      onKeyDown={(e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = (sel + (e.key === 'ArrowDown' ? 1 : -1) + lista.length) % (lista.length || 1); setI(n); document.getElementById('pal-' + n)?.scrollIntoView({ block: 'nearest' }) } if (e.key === 'Enter') { e.preventDefault(); ir(lista[sel]) } }} />
    <ul id="paleta-lista" role="listbox">{lista.map((a, n) => <li key={a.href + a.nome} id={'pal-' + n} role="option" aria-selected={n === sel} onClick={() => ir(a)} onMouseMove={() => n !== sel && setI(n)}><span>{a.nome}</span><small>{a.nota}</small></li>)}{!lista.length && <li className="nada">Nada encontrado.</li>}</ul>
  </dialog>
}
