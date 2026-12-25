<div align="center">

<img src="public/favicon.png" alt="Logo: VS Code ao vivo" width="120" />

# VS Code ao vivo: o editor de Estevam Souza como ele está agora

**Instalou uma extensão ou trocou o tema? O site muda em cerca de 20 segundos.**

Site em Next.js que mostra extensões, configurações, atalhos, tarefas, snippets e tema do VS Code do autor. Um vigia no computador percebe a mudança, tira o que é segredo e envia por MCP.

🔗 **Site:** [vscode-estevam.vercel.app](https://vscode-estevam.vercel.app)

> 🤝 **Vai continuar o projeto (você ou outro agente/dev)?** A limpeza de segredos existe em dois lugares e os dois precisam ser iguais: `src/lib/limpar.mjs` e a cópia em `agente/`. Mudou o vigia, rode `agente/instalar.sh`.

<br/>

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![VS Code](https://img.shields.io/badge/VS_Code-007ACC?style=for-the-badge&logoColor=white)
![MCP](https://img.shields.io/badge/MCP-142220?style=for-the-badge&logoColor=white)
![Vercel Blob](https://img.shields.io/badge/Vercel_Blob-000000?style=for-the-badge&logo=vercel&logoColor=white)
![LaunchAgent macOS](https://img.shields.io/badge/LaunchAgent_macOS-111111?style=for-the-badge&logo=apple&logoColor=white)

</div>

---

## 📑 Sumário

1. [O que é](#-o-que-é)
2. [É um SaaS ou Micro-SaaS?](#-é-um-saas-ou-micro-saas)
3. [Visão geral em números](#-visão-geral-em-números)
4. [Visão geral](#-visão-geral)
5. [Como funciona](#-como-funciona)
6. [Horas, cópias e projetos](#-horas-cópias-e-projetos)
7. [O que não vai ao ar](#-o-que-não-vai-ao-ar)
8. [MCP](#-mcp)
9. [Rodar e publicar](#-rodar-e-publicar)
10. [Estrutura de pastas](#-estrutura-de-pastas)
11. [Perguntas frequentes](#-perguntas-frequentes)
12. [Licença](#-licença)

---

## 🎯 O que é

Mostra o VS Code de Estevam Souza ao vivo: extensões, configurações, atalhos, snippets e tema. Um vigia no Mac percebe a mudança, limpa segredos e envia por MCP em cerca de 20 segundos. Next.js 16.

---

## 🏷 É um SaaS ou Micro-SaaS?

Site pessoal ou institucional, aberto a qualquer visitante. Não tem planos nem cobrança.

---

## 📊 Visão geral em números

| Item | Quantidade |
|---|---|
| Arquivos no repositório | 61 |
| Linhas de código | 1.670 |
| Linguagens principais | TypeScript (telas), JavaScript (módulos), TypeScript, CSS |
| Telas (rotas de página) | 12 |
| Rotas de API | 5 |

Contagem de 25/12/2026, sem dependências nem arquivos gerados pela instalação.

---

## 🔎 Visão geral

**[vscode-estevam.vercel.app](https://vscode-estevam.vercel.app)** mostra o meu VS Code como ele está: extensões, `settings.json`, atalhos, tarefas, snippets e tema. O site usa as cores do tema ligado no editor. Também traz os meus projetos, a stack, as horas programando, o GitHub e as extensões que publiquei.

---

## ⚡ Como funciona

1. `agente/` roda no Mac. O macOS o chama quando um arquivo do VS Code muda, e a cada 30 minutos por garantia.
2. Ele lê tudo sem alterar nada, tira o que é particular e chama a ferramenta `sincronizar` do servidor MCP do site.
3. `src/app/api/mcp` confere o token, procura segredos de novo, anota o que mudou e grava no Vercel Blob (privado).
4. As páginas abertas perguntam a cada 10 segundos se há novidade e se atualizam sozinhas.

---

## 📌 Horas, cópias e projetos

- **Horas** (`agente/horas.mjs`): estimativa pelos salvamentos do histórico do VS Code e pelos commits. Marcas a até 30 minutos contam como trabalho contínuo; a primeira de cada período vale 15. As marcas ficam em `horas.json`, no Mac. Vai ao site só o total por dia, hora e linguagem, nunca nome de arquivo.
- **Cópias na VPS** (`agente/copia.mjs`): quando algo muda e uma vez por dia, por SSH, em `/opt/vscode-ao-vivo/copias` (90 guardadas, soma conferida). Trazer de volta: `agente/restaurar.sh`.
- **Projetos, stack, GitHub e Marketplace** (`servidor/portfolio.mjs`): roda na VPS a cada 6 horas, dentro do contêiner do portal, e envia por MCP. Instalar ou atualizar: `servidor/instalar.sh`. Os nomes, os textos e o que não deve aparecer ficam no começo do arquivo.

---

## 📌 O que não vai ao ar

Senhas, tokens, chaves, e-mails, IPs, conexões de banco, servidores SSH, variáveis do terminal e o nome da pasta pessoal. As regras estão em `src/lib/limpar.mjs`; `agente/limpar.mjs` é cópia igual, e um teste confere isso. Para ver exatamente o que seria enviado: `node agente/enviar.mjs --mostrar`.

---

## 🧭 MCP

`https://vscode-estevam.vercel.app/api/mcp` (HTTP). A leitura é aberta: `resumo`, `listar_extensoes`, `ler_configuracoes`, `ler_atalhos`, `ler_snippets`, `ver_tema`, `mudancas`, `comandos_de_instalacao`, `horas`, `projetos`, `stack`, `github`, `extensoes_publicadas`, `copias`. Escrever (`sincronizar`, `sincronizar_horas`, `sincronizar_portfolio`, `registrar_copia`) exige o token. Sem MCP: `/api/dados` (JSON), `/mudancas.xml` (RSS) e `/api/cartao` (SVG).

```sh
claude mcp add --transport http vscode-estevam https://vscode-estevam.vercel.app/api/mcp
```

---

## 💻 Rodar e publicar

```sh
npm install && npm test
DADOS_LOCAL=.dados/d.json VSCODE_SYNC_TOKEN=<32 caracteres ou mais> npm run dev   # sem mexer nos dados de verdade
../publicar-vercel.sh vscode                                                       # Vercel; o push não publica
agente/instalar.sh                                                                 # liga o vigia (--tirar desliga)
```

Na Vercel: `VSCODE_SYNC_TOKEN` e `BLOB_READ_WRITE_TOKEN`. No Mac o token fica em `~/Library/Application Support/vscode-ao-vivo/config.json`, e o registro em `~/Library/Logs/vscode-ao-vivo.log`.

A ideia do site em forma de editor vem do [fala.dev](https://github.com/diego3g/faladev), de Diego Fernandes.

---

## 📁 Estrutura de pastas

```text
src/app/   páginas e rotas de API, inclusive a que recebe os dados
src/lib/   leitura dos dados e limpeza de segredos
agente/    vigia que roda no Mac
servidor/  parte de apoio fora da Vercel
testes/    conferências automáticas
```

---

## ❓ Perguntas frequentes

**Alguma senha pode ir parar no site?**
O vigia remove segredos antes de enviar e o site limpa de novo ao receber. A lista do que não vai ao ar está em **O que não vai ao ar**.

**Funciona com o Mac desligado?**
Sim. O site mostra o último estado recebido.

**Posso usar no meu VS Code?**
O código é do próprio autor e está preso aos caminhos do Mac dele. Serve como referência.

---

## 📄 Licença

Sem arquivo de licença neste repositório: até que uma seja incluída, valem os direitos do autor. Fale com [Estevam Souza](https://www.estevamsouza.com.br/contact) antes de reutilizar.

---

<div align="center">

Feito por [Estevam Souza](https://www.estevamsouza.com.br)

</div>
