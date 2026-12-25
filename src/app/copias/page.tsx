import type { Metadata } from 'next'
import Link from 'next/link'
import { Numeros, Vazio } from '@/comp/Graficos'
import { dia, hora, tamanho } from '@/lib/arquivos'
import { lerParte } from '@/lib/dados'

export const metadata: Metadata = { title: 'Cópias de segurança', description: 'Cópias do VS Code guardadas em servidor próprio.' }
export default async function Pagina() {
  const c = await lerParte('copia')
  if (!c) return <Vazio titulo="Cópias de segurança" />
  const u = c.ultima
  return <div className="texto"><h1>Cópias de segurança</h1><p className="abre">Quando algo muda no editor, e pelo menos uma vez por dia com o computador ligado, uma cópia vai para o meu servidor.</p>
    <Numeros itens={[['Última cópia', dia(u.em), `às ${hora(u.em)}`], ['Tamanho', tamanho(u.tamanho)], ['Guardadas', String(u.guardadas), 'até 90'], ['Espaço usado', tamanho(u.total)]]} />
    <h2>O que vai em cada cópia</h2>
    <ul className="traz">{u.itens.map((i) => <li key={i}>{i === 'extensoes.txt' ? `extensoes.txt, com as versões de ${u.extensoes} extensões` : i === 'horas.json' ? 'horas.json, com as marcas de tempo das horas' : i}</li>)}</ul>
    <h2>Como funciona</h2>
    <p>O arquivo sai compactado por SSH, com chave. {u.conferida && 'O servidor confere a soma SHA-256 e só depois troca a cópia antiga pela nova.'} As cópias não podem ser baixadas por este site.</p>
    <p>Se quiser o mesmo ambiente no seu computador, baixe o <Link href="/vscode/perfil">perfil pronto para importar</Link>.</p>
    {c.anteriores.length > 0 && <><h2>Cópias anteriores</h2><ul className="traz">{c.anteriores.map((a) => <li key={a.em}>{dia(a.em)}, às {hora(a.em)}, {tamanho(a.tamanho)}</li>)}</ul></>}</div>
}
