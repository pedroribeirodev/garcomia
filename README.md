# GarçomIA — MCP Server para Restaurante

MCP server que expõe os dados de um restaurante fictício (o "Boteco do Mineiro") para o Claude Desktop. O dono do restaurante abre o Claude e conversa naturalmente com o negócio: pergunta sobre vendas, estoque, reservas e recebe respostas analíticas baseadas nos dados reais.

## Como funciona

1. Servidor MCP escrito em TypeScript usando o SDK oficial da Anthropic
2. Dados fictícios de restaurante em SQLite (ingredientes, pratos, vendas, reservas)
3. 6 tools registradas no servidor com descrições em linguagem natural
4. Claude Desktop lê as descrições, decide qual tool chamar baseado na pergunta, recebe os dados e formata a resposta

A sacada do MCP: você expõe dados e capacidades, o LLM orquestra. Sem código de IA no servidor — quem pensa é o Claude Desktop.

## Exemplo real

Pergunta: "Como foram as vendas do restaurante na semana?"

Resposta do Claude (após consultar o MCP):

> Faturamento total: R$ 2.013,00 nos últimos 7 dias (média de ~R$ 287/dia).
>
> Top 5 pratos mais vendidos: Picanha na chapa (17 un, R$ 935), Mandioca frita (10 un, R$ 180), Prato do dia (9 un, R$ 225), Omelete completo (9 un, R$ 198), Caipirinha (6 un, R$ 84).
>
> A picanha sozinha respondeu por cerca de 46% do faturamento da semana — é o produto âncora. A mandioca frita aparece como acompanhamento natural dela. Do lado das bebidas, caipirinha + refrigerante + cerveja somam 15 vendas, o que parece baixo em relação ao volume de pratos principais. Pode valer olhar se tem gente pedindo só água ou se falta sugestão de bebida na hora do atendimento.

Nenhuma regra de análise foi programada no servidor. O Claude cruzou os dados e tirou as conclusões sozinho.

## Tools expostas

| Tool                    | O que faz                                             |
| ----------------------- | ----------------------------------------------------- |
| `consultar_estoque`     | Retorna quantidade de um ingrediente no estoque       |
| `ingredientes_acabando` | Lista ingredientes com estoque abaixo do mínimo       |
| `vendas_periodo`        | Ranking de pratos mais vendidos num período           |
| `sugerir_prato`         | Pratos do cardápio que usam um ingrediente específico |
| `faturamento`           | Faturamento total de um período                       |
| `reservas`              | Lista reservas de uma data                            |

## Setup

```bash
npm install
npx ts-node src/setup-db.ts
npx tsc
```

Configura no Claude Desktop. Abre o arquivo de config:

**Mac:** `~/Library/Application Support/Claude/claude_desktop_config.json`

Adiciona:

```json
{
  "mcpServers": {
    "garcomia": {
      "command": "/caminho/pro/node",
      "args": ["/caminho/pro/projeto/garcomia/dist/index.js"],
      "cwd": "/caminho/pro/projeto/garcomia"
    }
  }
}
```

Reinicia o Claude Desktop. Pergunta algo tipo "o que mais vendeu essa semana no restaurante?".

## Stack

- TypeScript
- @modelcontextprotocol/sdk (SDK oficial da Anthropic)
- better-sqlite3 (dados fictícios)
- stdio transport (comunicação com o Claude Desktop)

## O que aprendi construindo isso

MCP é o USB-C para IA: um padrão que conecta qualquer sistema a qualquer LLM sem integração custom. Você expõe dados via tools, o Claude lê a descrição de cada tool e decide quando chamar qual. A inteligência fica no modelo — o servidor só fornece capacidades.

A descrição de cada tool é crítica. É ela que o Claude usa pra decidir quando chamar. Descrição genérica = tool mal utilizada. Descrição específica com "use quando..." = Claude acerta o que usar na primeira tentativa.

Diferente do RAG, aqui não tem camada de LLM no servidor. Separação de responsabilidades clara: o servidor é fornecedor de dados, o LLM é consumidor inteligente. Quando você muda a tool, o Claude se adapta automaticamente — não precisa retreinar nem ajustar prompts.

---

Parte da minha trilha de estudos em IA aplicada.
