// Cópia de segurança do VS Code na minha VPS, por SSH só com chave: configurações, atalhos, tarefas, snippets, lista de extensões,
// perfil pronto para importar e as marcas das horas. Uma por dia, ou quando algo muda. Restaurar: agente/restaurar.sh
import { existsSync, mkdtempSync, copyFileSync, cpSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { USUARIO } from './coletar.mjs'
import { perfil } from './perfil.mjs'

const PASTA = '/opt/vscode-ao-vivo/copias', MANTER = 90
export function copiar(cfg, dados, arquivoHoras) {
  if (!cfg.vps) return null
  const t = mkdtempSync(join(tmpdir(), 'vscode-copia-')), dentro = []
  try {
    for (const f of ['settings.json', 'keybindings.json', 'tasks.json', 'mcp.json']) if (existsSync(join(USUARIO, f))) { copyFileSync(join(USUARIO, f), join(t, f)); dentro.push(f) }
    if (existsSync(join(USUARIO, 'snippets'))) { cpSync(join(USUARIO, 'snippets'), join(t, 'snippets'), { recursive: true }); dentro.push('snippets') }
    writeFileSync(join(t, 'extensoes.txt'), dados.extensoes.map((e) => `${e.id}@${e.versao}`).join('\n') + '\n')
    writeFileSync(join(t, 'estevam.code-profile'), JSON.stringify(perfil(dados)))
    if (existsSync(arquivoHoras)) copyFileSync(arquivoHoras, join(t, 'horas.json'))
    dentro.push('extensoes.txt', 'estevam.code-profile', 'horas.json')
    const tgz = execFileSync('/usr/bin/tar', ['-czf', '-', '-C', t, '.'], { maxBuffer: 64 << 20, env: { ...process.env, COPYFILE_DISABLE: '1' } })
    const soma = createHash('sha256').update(tgz).digest('hex'), nome = `vscode-${new Date().toISOString().slice(0, 19).replace(/:/g, '')}.tgz`
    // grava, confere a soma no servidor e só então apaga as mais antigas
    const cmd = `umask 077; mkdir -p ${PASTA} && cd ${PASTA} && cat > ${nome}.parte && echo '${soma}  ${nome}.parte' | sha256sum -c --quiet && mv ${nome}.parte ${nome} && ls -1t vscode-*.tgz | tail -n +${MANTER + 1} | xargs -r rm -f; ls -1 vscode-*.tgz | wc -l; stat -c %s ${nome}; du -sk . | cut -f1`
    const o = execFileSync('/usr/bin/ssh', ['-i', cfg.chave || join(homedir(), '.ssh/nexodesk-vps'), '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=15', cfg.vps, cmd], { input: tgz, encoding: 'utf8', timeout: 90000 }).trim().split('\n').map(Number)
    if (o.length !== 3 || o[1] !== tgz.length) throw new Error('a cópia não chegou inteira')
    return { em: new Date().toISOString(), tamanho: tgz.length, guardadas: o[0], total: o[2] * 1024, itens: dentro, extensoes: dados.extensoes.length, conferida: true }
  } finally { rmSync(t, { recursive: true, force: true }) }
}
