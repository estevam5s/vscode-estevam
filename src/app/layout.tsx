import '@fontsource-variable/inter'
import Abertura from '@/components/abertura'
import ChatSistema from '@/components/chat-sistema'
import '@fontsource-variable/jetbrains-mono'
import './estilo.css'
import './legal.css'
import type { Metadata, Viewport } from 'next'
import type { CSSProperties, ReactNode } from 'react'
import { Moldura } from '@/comp/Moldura'
import { emHoras, itens, SITE } from '@/lib/arquivos'
import { ler, lerParte, marca } from '@/lib/dados'
import { variaveis } from '@/lib/cores'

const descricao = 'Meu VS Code ao vivo, com extensões e configurações, mais os meus projetos, a stack e as horas programando.'
export const metadata: Metadata = {
  metadataBase: new URL(SITE), title: { default: 'VS Code de Estevam Souza', template: '%s | VS Code de Estevam Souza' }, description: descricao,
  icons: { icon: [{ url: '/favicon.ico', sizes: '48x48' }, { url: '/icone.svg', type: 'image/svg+xml' }], apple: '/apple-touch-icon.png' }, alternates: { types: { 'application/rss+xml': '/mudancas.xml' } }, openGraph: { title: 'VS Code de Estevam Souza', description: descricao, locale: 'pt_BR', type: 'website', url: SITE, siteName: 'VS Code de Estevam Souza', images: [{ url: '/social.png', width: 1200, height: 630, alt: 'VS Code de Estevam Souza' }] },
  twitter: { card: 'summary_large_image', title: 'VS Code de Estevam Souza', description: descricao, images: ['/social.png'] },
}
export async function generateViewport(): Promise<Viewport> {
  const d = await ler()
  return { themeColor: variaveis(d?.estado.tema)['--titulo'] }
}

export default async function Raiz({ children }: { children: ReactNode }) {
  const [d, p, h, m] = await Promise.all([ler(), lerParte('portfolio'), lerParte('horas'), marca()]), e = d?.estado
  return (
    <html lang="pt-BR" style={{ ...variaveis(e?.tema), colorScheme: e?.tema.claro ? 'light' : 'dark' } as CSSProperties}>
      <body>
        <Abertura />
        <Moldura itens={itens(d)} hash={m.marca} em={m.em} horas={h ? emHoras(h.total) : null} projetos={(p?.projetos ?? []).map(({ nome, url }) => ({ nome, url }))} tema={e?.tema.nome ?? ''} versao={e?.editor.versao ?? ''}
          configuracoes={Object.entries(e?.settings ?? {}).map(([chave, v]) => ({ chave, valor: JSON.stringify(v).slice(0, 120) }))}
          extensoes={(e?.extensoes ?? []).map(({ id, nome, autor, descricao, desativada, icone }) => ({ id, nome, autor, descricao: descricao.slice(0, 140), desativada, icone }))}>
          {children}
        </Moldura>
        <ChatSistema />
      </body>
    </html>
  )
}
