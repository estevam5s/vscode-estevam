import type { Metadata } from 'next'
import Link from 'next/link'
import { Copiar } from '@/comp/Copiar'
import { SITE } from '@/lib/arquivos'

export const metadata: Metadata = { title: 'Integrações', description: 'MCP, API aberta, RSS, cartão em SVG e perfil para importar.' }
const Bloco = ({ texto }: { texto: string }) => <div className="com-copia"><pre className="bloco">{texto}</pre><Copiar texto={texto} /></div>
export default function Pagina() {
  return <div className="texto"><h1>Integrações</h1><p className="abre">Os mesmos dados deste site, em formatos para outros programas. A leitura é aberta e não pede chave.</p>
    <h2>Assistentes de IA, por MCP</h2><p>São 14 consultas: extensões, configurações, atalhos, tema, mudanças, horas, projetos, stack, GitHub e outras.</p>
    <Bloco texto={`claude mcp add --transport http vscode-estevam ${SITE}/api/mcp`} />
    <h2>API em JSON</h2><p>Um pedido traz o resumo, as horas, os projetos e a stack.</p><Bloco texto={`curl ${SITE}/api/dados`} />
    <h2>Avisos por RSS</h2><p>Cada extensão instalada ou configuração alterada vira um item.</p><Bloco texto={`${SITE}/mudancas.xml`} />
    <h2>Cartão para README</h2><p>Uma imagem que se atualiza sozinha, com as cores do tema em uso.</p>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <p><img className="cartao-svg" src="/api/cartao" alt="Cartão com as horas, os projetos e as extensões" width={480} height={150} /></p><Bloco texto={`[![VS Code do Estevam](${SITE}/api/cartao)](${SITE})`} />
    <h2>Perfil do VS Code</h2><p>O <Link href="/vscode/perfil">estevam.code-profile</Link> leva configurações, atalhos e extensões para o seu editor. No VS Code, abra Perfis e escolha Importar perfil.</p>
    <h2>De onde vêm os dados</h2><ul className="traz"><li>VS Code do meu Mac: extensões, configurações, tema e horas</li><li>Meu portal de sistemas: projetos e imagens</li><li>Código dos repositórios: linguagens e ferramentas</li><li>GitHub: contribuições e repositórios públicos</li><li>Marketplace do VS Code: extensões publicadas e instalações</li></ul></div>
}
