export type Documento = { slug: string; titulo: string; resumo: string; secoes: { h: string; p?: string[]; l?: string[] }[] }
export const MARCA: string, LEGAL_DATA: string, LEGAL_ISO: string, LEGAL_URL: string, RESUMO: string
export const LEGAL_LINKS: [string, string][], LEGAL: Documento[]
export function docLegal(slug: string): Documento | undefined
export function corpo(d: Documento): Promise<string>
export function indice(): string
export function perdida(paginas: [string, string, string][]): string
