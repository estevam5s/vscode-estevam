'use client'
import { useState } from 'react'

export function Copiar({ texto, nome, rotulo = 'Copiar' }: { texto: string; nome?: string; rotulo?: string }) {
  const [feito, setFeito] = useState(false)
  const baixar = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([texto + '\n'], { type: 'text/plain' })); a.download = nome!; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000) }
  return <span className="acoes">
    <button type="button" onClick={() => navigator.clipboard.writeText(texto).then(() => { setFeito(true); setTimeout(() => setFeito(false), 2000) }).catch(() => {})}>{feito ? 'Copiado' : rotulo}</button>
    {nome && <button type="button" onClick={baixar}>Baixar</button>}
  </span>
}
