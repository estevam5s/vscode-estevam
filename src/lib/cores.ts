import type { Tema } from './dados'

const MAPA: Record<string, [string[], string, string]> = {
  '--fundo': [['editor.background'], '#1f1f1f', '#ffffff'], '--texto': [['editor.foreground', 'foreground'], '#cccccc', '#3b3b3b'],
  '--lateral': [['sideBar.background', 'editor.background'], '#181818', '#f8f8f8'], '--lateral-texto': [['sideBar.foreground', 'foreground', 'editor.foreground'], '#cccccc', '#3b3b3b'],
  '--barra': [['activityBar.background', 'sideBar.background'], '#181818', '#f8f8f8'], '--barra-ligada': [['activityBar.foreground', 'editor.foreground'], '#d7d7d7', '#1f1f1f'], '--barra-apagada': [['activityBar.inactiveForeground', 'descriptionForeground'], '#868686', '#616161'],
  '--titulo': [['titleBar.activeBackground', 'activityBar.background', 'sideBar.background'], '#181818', '#f8f8f8'], '--titulo-texto': [['titleBar.activeForeground', 'foreground', 'editor.foreground'], '#cccccc', '#1e1e1e'],
  '--abas': [['editorGroupHeader.tabsBackground', 'sideBar.background'], '#181818', '#f8f8f8'], '--aba': [['tab.activeBackground', 'editor.background'], '#1f1f1f', '#ffffff'], '--aba-texto': [['tab.activeForeground', 'editor.foreground'], '#ffffff', '#3b3b3b'], '--aba-apagada': [['tab.inactiveForeground', 'descriptionForeground'], '#9d9d9d', '#868686'],
  '--linha': [['sideBar.border', 'panel.border', 'editorGroup.border', 'widget.border'], '#2b2b2b', '#e5e5e5'], '--foco': [['focusBorder', 'button.background', 'textLink.foreground'], '#0078d4', '#005fb8'],
  '--sel': [['list.activeSelectionBackground', 'list.inactiveSelectionBackground'], '#04395e', '#e8e8e8'], '--sel-texto': [['list.activeSelectionForeground', 'editor.foreground'], '#ffffff', '#000000'], '--passa': [['list.hoverBackground'], '#2a2d2e', '#f2f2f2'],
  '--rodape': [['statusBar.background', 'sideBar.background'], '#181818', '#f8f8f8'], '--rodape-texto': [['statusBar.foreground', 'foreground', 'editor.foreground'], '#cccccc', '#3b3b3b'],
  '--botao': [['button.background', 'focusBorder'], '#0078d4', '#005fb8'], '--botao-texto': [['button.foreground'], '#ffffff', '#ffffff'], '--elo': [['textLink.foreground', 'focusBorder'], '#4daafc', '#005fb8'],
  '--campo': [['input.background'], '#313131', '#ffffff'], '--campo-texto': [['input.foreground', 'editor.foreground'], '#cccccc', '#3b3b3b'], '--numero': [['editorLineNumber.foreground'], '#6e7681', '#6e7681'],
  '--mais': [['gitDecoration.addedResourceForeground', 'gitDecoration.untrackedResourceForeground', 'terminal.ansiGreen'], '#81b88b', '#587c0c'], '--menos': [['gitDecoration.deletedResourceForeground', 'errorForeground', 'terminal.ansiRed'], '#c74e39', '#ad0707'], '--muda': [['gitDecoration.modifiedResourceForeground', 'terminal.ansiYellow'], '#e2c08d', '#895503'],
}
const VALIDA = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i
const canais = (h: string) => { const s = h.slice(1); const c = s.length < 5 ? [...s].map((x) => x + x) : s.match(/../g)!; return c.map((x) => parseInt(x, 16)) }
const luz = (h: string) => { const [r, g, b] = canais(h).map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
const contraste = (a: string, b: string) => { const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
// Pares que alguém precisa ler: se o tema deixar fraco demais, cai para a cor do texto comum ou para preto e branco.
const PARES: [string, string, number][] = [['--texto', '--fundo', 4.5], ['--lateral-texto', '--lateral', 4.5], ['--titulo-texto', '--titulo', 4.5], ['--aba-texto', '--aba', 4.5], ['--aba-apagada', '--abas', 4.5], ['--sel-texto', '--sel', 4.5], ['--rodape-texto', '--rodape', 4.5], ['--botao-texto', '--botao', 4.5], ['--campo-texto', '--campo', 4.5], ['--elo', '--fundo', 4.5], ['--barra-ligada', '--barra', 3], ['--barra-apagada', '--barra', 3], ['--numero', '--fundo', 3], ['--mais', '--fundo', 4.5], ['--menos', '--fundo', 4.5], ['--muda', '--fundo', 4.5]]

export function variaveis(t?: Tema): Record<string, string> {
  const r: Record<string, string> = {}
  const base = t?.colors['editor.background'] && VALIDA.test(t.colors['editor.background']) ? t.colors['editor.background'] : t?.claro ? '#ffffff' : '#1f1f1f'
  const solida = (h: string, chao: string) => { const c = canais(h), f = canais(chao), a = (c[3] ?? 255) / 255; return '#' + [0, 1, 2].map((i) => Math.round(c[i] * a + f[i] * (1 - a)).toString(16).padStart(2, '0')).join('') }
  for (const [v, [chaves, escuro, claro]] of Object.entries(MAPA)) {
    const c = chaves.map((k) => t?.colors[k]).find((x) => x && VALIDA.test(x))
    r[v] = solida(c || (t?.claro ? claro : escuro), v === '--fundo' ? (t?.claro ? '#ffffff' : '#000000') : base)
  }
  for (const [frente, fundo, min] of PARES) if (contraste(r[frente], r[fundo]) < min)
    r[frente] = contraste(r['--texto'], r[fundo]) >= min ? r['--texto'] : contraste('#ffffff', r[fundo]) > contraste('#000000', r[fundo]) ? '#ffffff' : '#000000'
  // Vários temas usam na borda a mesma cor do fundo: sem isto os painéis se misturam.
  if (contraste(r['--linha'], r['--fundo']) < 1.25) r['--linha'] = solida(r['--texto'].slice(0, 7) + '33', r['--fundo'])
  return r
}
