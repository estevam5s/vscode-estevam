// Tira do que vai ao ar tudo o que não pode ser público. Roda no Mac, antes do envio, e de novo no site.
export const OCULTO = '[oculto]'

const CHAVE = /(token(?!Color|iz|s?Color)|secret|senha|passw|passphrase|api[-_. ]?key|private[-_. ]?key|access[-_. ]?key|credential|cookie|webhook|connection|authorization|\bauth\b|proxy|\bdsn\b|database_?url)/i
// Conteúdo que mostra máquinas, contas ou servidores.
const RAMO = /^(remote\.SSH\.|remote\.tunnels|sqltools\.|mssql\.|pgsql\.|database-client\.|rest-client\.|terminal\.integrated\.env\.|http\.|.*\.(hosts?|servers?|accounts?|username|user|email|endpoint)$)/i
const VALOR = [
  /\b(sk|rk|pk)[-_](live|test|ant|proj|or)[-_A-Za-z0-9]{8,}/, /\bsk-[A-Za-z0-9_-]{16,}/, /\bgh[pousr]_[A-Za-z0-9]{20,}/, /\bgithub_pat_\w{20,}/,
  /\bglpat-[\w-]{16,}/, /\bnvapi-[\w-]{16,}/, /\bxox[abprs]-[\w-]{10,}/, /\bAKIA[0-9A-Z]{16}\b/, /\bAIza[\w-]{30,}/, /\bnpm_[A-Za-z0-9]{30,}/, /\bvc[pkria]_\w{20,}/,
  /\beyJ[\w-]{10,}\.[\w-]{10,}/, /-----BEGIN [A-Z ]*PRIVATE KEY/, /\bbearer\s+[\w.-]{12,}/i,
  /\/\/[^\s/:@]+:[^\s/@]+@/, /[\w.+-]+@[\w-]+\.[a-z]{2,}/i,
  /\b(?!127\.0\.0\.1\b|0\.0\.0\.0\b)(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/,
]
const embaralhado = (s) => (s.match(/[A-Za-z0-9+_=-]{32,}/g) || []).some((p) => /\d/.test(p) && /[a-z]/.test(p) && (/[A-Z]/.test(p) || /^[0-9a-f]+$/.test(p)))
const secreto = (s) => VALOR.some((r) => r.test(s)) || embaralhado(s)

const texto = (s) => {
  const t = s.replace(/\/Users\/[^/\s"']+/g, '~').replace(/\/home\/[^/\s"']+/g, '~').replace(/[A-Z]:\\Users\\[^\\\s"']+/gi, '~')
  return secreto(t) ? OCULTO : t.replace(/\/Volumes\/[^/\s"']+/g, '/Volumes/…')
}

/** Limpa um valor qualquer. `chaves` diz se os nomes dos campos também contam. */
export function limpar(v, chaves = true) {
  if (typeof v === 'string') return texto(v)
  if (Array.isArray(v)) return v.map((x) => limpar(x, chaves))
  if (v && typeof v === 'object') {
    const r = {}
    for (const [k, x] of Object.entries(v)) {
      const nome = texto(k)
      const esconde = chaves && (CHAVE.test(k) || RAMO.test(k)) && typeof x !== 'boolean' && typeof x !== 'number' && x !== null
      r[nome] = esconde ? OCULTO : limpar(x, chaves)
    }
    return r
  }
  return v
}

/** Segunda conferência: diz se ainda sobrou algo com cara de segredo. */
export function vaza(v) {
  if (typeof v === 'string') return v !== OCULTO && (secreto(v) || /\/Users\/(?!…)[^/\s]+/.test(v))
  if (Array.isArray(v)) return v.some(vaza)
  if (v && typeof v === 'object') return Object.entries(v).some(([k, x]) => vaza(k) || vaza(x))
  return false
}

/** JSON com comentários e vírgula sobrando, como o VS Code aceita. */
export function lerJsonc(s) {
  let r = ''
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (c === '"') { const a = i; for (i++; i < s.length && s[i] !== '"'; i++) if (s[i] === '\\') i++; r += s.slice(a, i + 1) }
    else if (c === '/' && s[i + 1] === '/') { while (i < s.length && s[i] !== '\n') i++; r += '\n' }
    else if (c === '/' && s[i + 1] === '*') { i = s.indexOf('*/', i + 2) + 1; if (!i) break }
    else if (c === '}' || c === ']') r = r.replace(/,\s*$/, '') + c
    else if (c !== '\uFEFF') r += c
  }
  return r.trim() ? JSON.parse(r) : null
}
