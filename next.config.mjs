const inicio = ['/terminal/:p*', '/softwares/:p*', '/others/:p*', '/projeto/:p*']
// Os ícones das extensões passam pelo próprio site; nada de fora é carregado.
const csp = "default-src 'self'; script-src 'self' 'unsafe-inline' https://sistemas.estevamsouza.com.br" + (process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : '') + "; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob: https:; connect-src 'self' https://sistemas.estevamsouza.com.br; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'"
export default {
  poweredByHeader: false,
  images: { remotePatterns: [{ protocol: 'https', hostname: '*.gallery.vsassets.io' }, { protocol: 'https', hostname: 'sistemas.estevamsouza.com.br', pathname: '/ver/**' }], imageSizes: [32, 64, 96, 128, 256], deviceSizes: [384, 768], minimumCacheTTL: 2678400 },
  redirects: async () => [
    ...inicio.map((source) => ({ source, destination: '/', permanent: false })),
    { source: '/vscode', destination: '/', permanent: false },
  ],
  headers: async () => [{ source: '/:p*', headers: [
    { key: 'Content-Security-Policy', value: csp },
    { key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  ] }],
}
