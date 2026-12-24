# VS Code ao vivo

**[vscode-estevam.vercel.app](https://vscode-estevam.vercel.app)** mostra o meu VS Code como ele está: extensões, `settings.json`, atalhos, tarefas, snippets e tema. O site usa as cores do tema ligado no editor.

## Como funciona

1. `agente/` roda no Mac. O macOS o chama quando um arquivo do VS Code muda, e a cada 30 minutos por garantia.
2. Ele lê tudo sem alterar nada, tira o que é particular e chama a ferramenta `sincronizar` do servidor MCP do site.
3. `src/app/api/mcp` confere o token, procura segredos de novo, anota o que mudou e grava no Vercel Blob (privado).
4. As páginas abertas perguntam a cada 10 segundos se há novidade e se atualizam sozinhas.

## O que não vai ao ar

Senhas, tokens, chaves, e-mails, IPs, conexões de banco, servidores SSH, variáveis do terminal e o nome da pasta pessoal. As regras estão em `src/lib/limpar.mjs`; `agente/limpar.mjs` é cópia igual, e um teste confere isso. Para ver exatamente o que seria enviado: `node agente/enviar.mjs --mostrar`.

## MCP

`https://vscode-estevam.vercel.app/api/mcp` (HTTP). A leitura é aberta: `resumo`, `listar_extensoes`, `ler_configuracoes`, `ler_atalhos`, `ler_snippets`, `ver_tema`, `mudancas`, `comandos_de_instalacao`. Escrever (`sincronizar`) exige o token.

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
