import type { Metadata } from 'next'
import { perdida } from '@/lib/legal.mjs'

export const metadata: Metadata = { title: 'Página não encontrada', robots: { index: false, follow: true } }
const html = perdida([
  ['/', 'Início', 'O VS Code como está agora'],
  ['/mudancas', 'Mudanças', 'O que entrou e saiu nos últimos dias. A extensão que você procura pode ter sido removida'],
  ['/vscode/settings', 'settings.json', 'As configurações do editor'],
  ['/projetos', 'Projetos', 'O que está sendo construído aqui'],
  ['/legal', 'Documentos', 'Termos, privacidade e segurança'],
])
export default function Nada() { return <div className="lg" dangerouslySetInnerHTML={{ __html: html }} /> }
