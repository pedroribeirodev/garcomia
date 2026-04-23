import Database from "better-sqlite3";

const db = new Database(
  "/Users/pedroribeiro/Documents/estudos/garcomia/garcomia.db",
);

export function consultarEstoque(nome: string) {
  const stmt = db.prepare(
    "SELECT nome, quantidade, unidade FROM ingredientes WHERE LOWER(nome) LIKE LOWER(?)",
  );
  const resultado = stmt.all(`%${nome}%`);

  if (resultado.length === 0) {
    return { mensagem: `Ingrediente "${nome}" não encontrado no estoque.` };
  }

  return resultado;
}

export function ingredientesAcabando() {
  const stmt = db.prepare(
    "SELECT nome, quantidade, unidade, estoque_minimo FROM ingredientes WHERE quantidade <= estoque_minimo",
  );
  return stmt.all();
}

export function vendasPeriodo(dias: number) {
  const dataLimite = new Date(Date.now() - dias * 86400000)
    .toISOString()
    .split("T")[0];

  const stmt = db.prepare(`
    SELECT p.nome, SUM(v.quantidade) as total_vendido, p.preco
    FROM vendas v
    JOIN pratos p ON p.id = v.prato_id
    WHERE v.data >= ?
    GROUP BY p.id
    ORDER BY total_vendido DESC
    LIMIT 10
  `);

  return stmt.all(dataLimite);
}

export function sugerirPrato(ingrediente: string) {
  const stmt = db.prepare(
    "SELECT nome, preco, ingredientes_principais FROM pratos WHERE LOWER(ingredientes_principais) LIKE LOWER(?)",
  );
  const resultado = stmt.all(`%${ingrediente}%`);

  if (resultado.length === 0) {
    return {
      mensagem: `Nenhum prato do cardápio usa "${ingrediente}" como ingrediente principal.`,
    };
  }

  return resultado;
}

export function faturamento(dias: number) {
  const dataLimite = new Date(Date.now() - dias * 86400000)
    .toISOString()
    .split("T")[0];

  const stmt = db.prepare(`
    SELECT SUM(v.quantidade * p.preco) as total
    FROM vendas v
    JOIN pratos p ON p.id = v.prato_id
    WHERE v.data >= ?
  `);

  const resultado = stmt.get(dataLimite) as { total: number };

  return {
    periodo_dias: dias,
    faturamento_total: resultado.total || 0,
    moeda: "BRL",
  };
}

export function reservas(data: string) {
  const stmt = db.prepare(
    "SELECT nome_cliente, horario, pessoas FROM reservas WHERE data = ? ORDER BY horario",
  );
  const resultado = stmt.all(data);

  if (resultado.length === 0) {
    return { mensagem: `Nenhuma reserva encontrada para ${data}.` };
  }

  return resultado;
}
