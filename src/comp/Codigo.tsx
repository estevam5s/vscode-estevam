import { colorir } from '@/lib/realce'
import type { Tema } from '@/lib/dados'
import { Copiar } from './Copiar'

export async function Codigo({ texto, lingua, tema, nome, nota }: { texto: string; lingua: string; tema: Tema; nome: string; nota: string }) {
  return <div className="folha"><div className="trilha"><span>{nota}</span><Copiar texto={texto} nome={nome} /></div>
    <div className="codigo" tabIndex={0} aria-label={nome} dangerouslySetInnerHTML={{ __html: await colorir(texto, lingua, tema) }} /></div>
}
