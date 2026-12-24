import type { Estado, Mudanca } from './dados'

const curto = (v: unknown) => { if (v === undefined) return undefined; const s = JSON.stringify(v); return s.length > 90 ? s.slice(0, 89) + '…' : s }

/** O que mudou entre duas leituras do VS Code. */
export function comparar(antes: Estado | undefined, agora: Estado, em: string): Mudanca[] {
  if (!antes) return []
  const m: Mudanca[] = []
  const a = new Map(antes.extensoes.map((e) => [e.id.toLowerCase(), e])), b = new Map(agora.extensoes.map((e) => [e.id.toLowerCase(), e]))
  for (const [id, e] of b) {
    const x = a.get(id)
    if (!x) m.push({ em, tipo: 'instalou', alvo: e.id, nome: e.nome, para: e.versao })
    else {
      if (x.versao !== e.versao) m.push({ em, tipo: 'atualizou', alvo: e.id, nome: e.nome, de: x.versao, para: e.versao })
      if (x.desativada !== e.desativada) m.push({ em, tipo: e.desativada ? 'desligou' : 'ligou', alvo: e.id, nome: e.nome })
    }
  }
  for (const [id, e] of a) if (!b.has(id)) m.push({ em, tipo: 'removeu', alvo: e.id, nome: e.nome, de: e.versao })
  for (const k of new Set([...Object.keys(antes.settings), ...Object.keys(agora.settings)])) {
    const de = curto(antes.settings[k]), para = curto(agora.settings[k])
    if (JSON.stringify(antes.settings[k]) === JSON.stringify(agora.settings[k])) continue
    m.push({ em, tipo: para === undefined ? 'apagou' : 'configurou', alvo: 'settings.json', nome: k, de, para })
  }
  for (const [arquivo, x, y] of [['keybindings.json', antes.keybindings, agora.keybindings], ['tasks.json', antes.tasks, agora.tasks]] as const)
    if (JSON.stringify(x) !== JSON.stringify(y)) m.push({ em, tipo: 'alterou', alvo: arquivo, nome: arquivo })
  for (const f of new Set([...Object.keys(antes.snippets), ...Object.keys(agora.snippets)]))
    if (JSON.stringify(antes.snippets[f]) !== JSON.stringify(agora.snippets[f])) m.push({ em, tipo: agora.snippets[f] ? 'alterou' : 'apagou', alvo: f, nome: f })
  if (antes.editor.versao !== agora.editor.versao) m.push({ em, tipo: 'atualizou', alvo: 'Visual Studio Code', nome: 'Visual Studio Code', de: antes.editor.versao ?? undefined, para: agora.editor.versao ?? undefined })
  return m
}
