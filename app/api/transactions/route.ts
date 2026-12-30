import Database from "better-sqlite3";
import path from "node:path";
import { connection } from "next/server";

type Transaction = {
  id: number;
  invoice: string;
  time: string;
  customer: string;
  customer_name: string | null;
  customer_address: string | null;
  customer_contact: string | null;
  items: number;
  payment: string;
  status: string;
  amount: string;
};

function openDatabase() {
  return new Database(path.join(process.cwd(), "data", "philpos.db"));
}

export async function GET() {
  await connection();
  const database = openDatabase();

  try {
    const transactions = database.prepare(`
      SELECT id, invoice, time, customer, customer_name, customer_address, customer_contact,
             items, payment, status, amount
      FROM transactions
      ORDER BY id DESC
    `).all() as Transaction[];

    return Response.json(transactions);
  } finally {
    database.close();
  }
}
