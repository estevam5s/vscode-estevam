# VS Code ao vivo

**[vscode-estevam.vercel.app](https://vscode-estevam.vercel.app)** mostra o meu VS Code como ele está: extensões, `settings.json`, atalhos, tarefas, snippets e tema. O site usa as cores do tema ligado no editor. Também traz os meus projetos, a stack, as horas programando, o GitHub e as extensões que publiquei.

## Como funciona

1. `agente/` roda no Mac. O macOS o chama quando um arquivo do VS Code muda, e a cada 30 minutos por garantia.
2. Ele lê tudo sem alterar nada, tira o que é particular e chama a ferramenta `sincronizar` do servidor MCP do site.
3. `src/app/api/mcp` confere o token, procura segredos de novo, anota o que mudou e grava no Vercel Blob (privado).
4. As páginas abertas perguntam a cada 10 segundos se há novidade e se atualizam sozinhas.

## Horas, cópias e projetos

- **Horas** (`agente/horas.mjs`): estimativa pelos salvamentos do histórico do VS Code e pelos commits. Marcas a até 30 minutos contam como trabalho contínuo; a primeira de cada período vale 15. As marcas ficam em `horas.json`, no Mac. Vai ao site só o total por dia, hora e linguagem, nunca nome de arquivo.
- **Cópias na VPS** (`agente/copia.mjs`): quando algo muda e uma vez por dia, por SSH, em `/opt/vscode-ao-vivo/copias` (90 guardadas, soma conferida). Trazer de volta: `agente/restaurar.sh`.
- **Projetos, stack, GitHub e Marketplace** (`servidor/portfolio.mjs`): roda na VPS a cada 6 horas, dentro do contêiner do portal, e envia por MCP. Instalar ou atualizar: `servidor/instalar.sh`. Os nomes, os textos e o que não deve aparecer ficam no começo do arquivo.

## O que não vai ao ar

Senhas, tokens, chaves, e-mails, IPs, conexões de banco, servidores SSH, variáveis do terminal e o nome da pasta pessoal. As regras estão em `src/lib/limpar.mjs`; `agente/limpar.mjs` é cópia igual, e um teste confere isso. Para ver exatamente o que seria enviado: `node agente/enviar.mjs --mostrar`.

## MCP

`https://vscode-estevam.vercel.app/api/mcp` (HTTP). A leitura é aberta: `resumo`, `listar_extensoes`, `ler_configuracoes`, `ler_atalhos`, `ler_snippets`, `ver_tema`, `mudancas`, `comandos_de_instalacao`, `horas`, `projetos`, `stack`, `github`, `extensoes_publicadas`, `copias`. Escrever (`sincronizar`, `sincronizar_horas`, `sincronizar_portfolio`, `registrar_copia`) exige o token. Sem MCP: `/api/dados` (JSON), `/mudancas.xml` (RSS) e `/api/cartao` (SVG).

```sh
claude mcp add --transport http vscode-estevam https://vscode-estevam.vercel.app/api/mcp
```

## Rodar e publicar

```sh
npm install && npm test
DADOS_LOCAL=.dados/d.json VSCODE_SYNC_TOKEN=<32 caracteres ou mais> npm run dev   # sem mexer nos dados de verdade
../publicar-vercel.sh vscode                                                       # Vercel; o push não publica
agente/instalar.sh                                                                 # liga o vigia (--tirar desliga)
```

Na Vercel: `VSCODE_SYNC_TOKEN` e `BLOB_READ_WRITE_TOKEN`. No Mac o token fica em `~/Library/Application Support/vscode-ao-vivo/config.json`, e o registro em `~/Library/Logs/vscode-ao-vivo.log`.

A ideia do site em forma de editor vem do [fala.dev](https://github.com/diego3g/faladev), de Diego Fernandes.
