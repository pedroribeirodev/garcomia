#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import {
  consultarEstoque,
  faturamento,
  ingredientesAcabando,
  reservas,
  sugerirPrato,
  vendasPeriodo,
} from "./tools.js";

const server = new Server(
  { name: "garcomia", version: "1.0.0" },
  { capabilities: { tools: {} } },
);

// Lista as tools disponíveis. O Claude lê isso pra decidir qual chamar.
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "consultar_estoque",
      description:
        "Consulta a quantidade atual de um ingrediente no estoque do restaurante. Use quando o usuário perguntar sobre quanto tem de um ingrediente específico.",
      inputSchema: {
        type: "object",
        properties: {
          ingrediente: {
            type: "string",
            description:
              "Nome do ingrediente (ex: 'frango', 'cerveja', 'arroz')",
          },
        },
        required: ["ingrediente"],
      },
    },
    {
      name: "ingredientes_acabando",
      description:
        "Retorna lista de ingredientes com estoque abaixo do mínimo. Use quando o usuário perguntar o que tá acabando, o que precisa comprar, ou o que tá em falta.",
      inputSchema: { type: "object", properties: {} },
    },
    {
      name: "vendas_periodo",
      description:
        "Retorna os pratos mais vendidos num período. Use quando o usuário perguntar o que mais vendeu, quais pratos bombaram, ou ranking de vendas.",
      inputSchema: {
        type: "object",
        properties: {
          dias: {
            type: "number",
            description:
              "Número de dias pra trás a partir de hoje (ex: 7 para última semana, 30 para último mês)",
          },
        },
        required: ["dias"],
      },
    },
    {
      name: "sugerir_prato",
      description:
        "Sugere pratos do cardápio que usam um ingrediente específico. Use quando o usuário disser que tá com sobra de algum ingrediente e quiser ideia de prato.",
      inputSchema: {
        type: "object",
        properties: {
          ingrediente: {
            type: "string",
            description: "Ingrediente disponível (ex: 'frango', 'feijão')",
          },
        },
        required: ["ingrediente"],
      },
    },
    {
      name: "faturamento",
      description:
        "Calcula o faturamento total de um período em reais. Use quando o usuário perguntar quanto faturou, receita, ou vendas em valor.",
      inputSchema: {
        type: "object",
        properties: {
          dias: {
            type: "number",
            description: "Número de dias pra trás a partir de hoje",
          },
        },
        required: ["dias"],
      },
    },
    {
      name: "reservas",
      description:
        "Lista as reservas de uma data específica. Use quando o usuário perguntar sobre reservas, quem vai vir, ou movimentação de uma data.",
      inputSchema: {
        type: "object",
        properties: {
          data: {
            type: "string",
            description: "Data no formato YYYY-MM-DD (ex: '2026-04-26')",
          },
        },
        required: ["data"],
      },
    },
  ],
}));

// Quando o Claude chama uma tool, esse handler executa
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  let result: unknown;

  switch (name) {
    case "consultar_estoque":
      result = consultarEstoque(args!.ingrediente as string);
      break;
    case "ingredientes_acabando":
      result = ingredientesAcabando();
      break;
    case "vendas_periodo":
      result = vendasPeriodo(args!.dias as number);
      break;
    case "sugerir_prato":
      result = sugerirPrato(args!.ingrediente as string);
      break;
    case "faturamento":
      result = faturamento(args!.dias as number);
      break;
    case "reservas":
      result = reservas(args!.data as string);
      break;
    default:
      throw new Error(`Tool desconhecida: ${name}`);
  }

  return {
    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
  };
});

// Inicia o server via stdio (Claude Desktop se conecta assim)
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch(console.error);
