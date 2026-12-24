'use client'
import Image from 'next/image'
import { useState } from 'react'
import { icone } from '@/lib/arquivos'

export function Icone({ id, nome, tam, tem }: { id: string; nome: string; tam: number; tem: boolean }) {
  const [falhou, setFalhou] = useState(!tem)
  if (falhou) return <span className="icone letra" style={{ width: tam, height: tam }} aria-hidden>{nome.slice(0, 1)}</span>
  return <Image className="icone" src={icone(id)} alt="" width={tam} height={tam} onError={() => setFalhou(true)} />
}
