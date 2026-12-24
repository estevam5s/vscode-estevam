import { SITE } from '@/lib/arquivos'
export default () => ({ rules: { userAgent: '*', allow: '/', disallow: '/api/' }, sitemap: SITE + '/sitemap.xml' })
