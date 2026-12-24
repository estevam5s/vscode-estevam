import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import './estilo.css'
import type { Metadata, Viewport } from 'next'
import type { CSSProperties, ReactNode } from 'react'
import { Moldura } from '@/comp/Moldura'
import { itens, SITE } from '@/lib/arquivos'
import { ler } from '@/lib/dados'
import { variaveis } from '@/lib/cores'

const descricao = 'As extensões, as configurações e o tema do meu VS Code, atualizados sozinhos quando mudo algo no editor.'
export const metadata: Metadata = {
  metadataBase: new URL(SITE), title: { default: 'VS Code de Estevam Souza', template: '%s | VS Code de Estevam Souza' }, description: descricao,
  icons: '/favicon.png', openGraph: { title: 'VS Code de Estevam Souza', description: descricao, locale: 'pt_BR', type: 'website', url: SITE },
}
export async function generateViewport(): Promise<Viewport> {
  const d = await ler()
  return { themeColor: variaveis(d?.estado.tema)['--titulo'] }
}

export default async function Raiz({ children }: { children: ReactNode }) {
  const d = await ler(), e = d?.estado
  return (
    <html lang="pt-BR" style={{ ...variaveis(e?.tema), colorScheme: e?.tema.claro ? 'light' : 'dark' } as CSSProperties}>
      <body>
        <Moldura itens={itens(d)} hash={e?.hash ?? null} em={e?.em ?? null} tema={e?.tema.nome ?? ''} versao={e?.editor.versao ?? ''}
          configuracoes={Object.entries(e?.settings ?? {}).map(([chave, v]) => ({ chave, valor: JSON.stringify(v).slice(0, 120) }))}
          extensoes={(e?.extensoes ?? []).map(({ id, nome, autor, descricao, desativada, icone }) => ({ id, nome, autor, descricao: descricao.slice(0, 140), desativada, icone }))}>
          {children}
        </Moldura>
      </body>
    </html>
  )
}
