// Perfil no formato que o VS Code importa (Perfis, Importar perfil). agente/perfil.mjs é cópia igual.
export function perfil(e) {
  const j = (v) => JSON.stringify(v, null, 2)
  const p = {
    name: 'Estevam Souza', icon: 'code',
    settings: JSON.stringify({ settings: j(e.settings) }),
    extensions: JSON.stringify(e.extensoes.filter((x) => x.loja).map((x) => ({ identifier: { id: x.id }, displayName: x.nome, ...(x.desativada && { disabled: true }) }))),
  }
  if (e.keybindings?.length) p.keybindings = JSON.stringify({ keybindings: j(e.keybindings), platform: 1 })
  if (e.tasks) p.tasks = JSON.stringify({ tasks: j(e.tasks) })
  if (Object.keys(e.snippets || {}).length) p.snippets = JSON.stringify({ snippets: Object.fromEntries(Object.entries(e.snippets).map(([k, v]) => [k, j(v)])) })
  return p
}
