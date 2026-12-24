import { createHighlighterCore } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import jsonc from 'shiki/langs/jsonc.mjs'
import sh from 'shiki/langs/shellscript.mjs'
import md from 'shiki/langs/markdown.mjs'
import reserva from 'shiki/themes/dark-plus.mjs'
import type { Tema } from './dados'

/** Colore o código com o mesmo tema que está ligado no VS Code. */
export async function colorir(codigo: string, lang: string, tema?: Tema) {
  const t: any = tema?.tokenColors.length ? { name: 'meu', type: tema.claro ? 'light' : 'dark', colors: tema.colors, tokenColors: tema.tokenColors } : reserva
  const h = await createHighlighterCore({ themes: [t], langs: [jsonc, sh, md], engine: createJavaScriptRegexEngine({ forgiving: true }) })
  const html = h.codeToHtml(codigo, { lang, theme: t === reserva ? 'dark-plus' : 'meu' })
  h.dispose()
  return html
}
