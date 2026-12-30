import Database from "better-sqlite3";
import path from "node:path";
import { connection } from "next/server";

function openDatabase() {
  const database = new Database(path.join(process.cwd(), "data", "philpos.db"));
  database.exec(`
    CREATE TABLE IF NOT EXISTS sale_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      transaction_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      product_name TEXT NOT NULL,
      price INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      line_total INTEGER NOT NULL
    )
  `);
  return database;
}

export async function GET() {
  await connection();
  const database = openDatabase();

  try {
    const transactions = database.prepare(`
      SELECT id, invoice, time, customer, customer_name, items, payment, status, amount
      FROM transactions ORDER BY id DESC
    `).all();
    const products = database.prepare(`
      SELECT id, name, price, stock, emoji, category FROM products ORDER BY id
    `).all();
    const saleItems = database.prepare(`
      SELECT product_name, SUM(quantity) AS sold, SUM(line_total) AS revenue
      FROM sale_items GROUP BY product_name ORDER BY sold DESC LIMIT 5
    `).all();
    const paymentMethods = database.prepare(`
      SELECT payment, COUNT(*) AS count, SUM(CAST(amount AS REAL)) AS total
      FROM transactions GROUP BY payment
    `).all();

    return Response.json({
      transactions,
      products,
      saleItems,
      paymentMethods,
      lowStockCount: (products as Array<{ stock: number }>).filter((product) => product.stock < 10).length,
    });
  } finally {
    database.close();
  }
}
