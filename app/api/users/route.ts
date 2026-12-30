import Database from "better-sqlite3";
import path from "node:path";
import { connection } from "next/server";

type User = {
  id: number;
  initials: string;
  name: string;
  email: string;
  role: string;
  shift: string;
  last_active: string;
  status: string;
};

function openDatabase() {
  const database = new Database(path.join(process.cwd(), "data", "philpos.db"));
  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      initials TEXT NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      role TEXT NOT NULL,
      shift TEXT NOT NULL,
      last_active TEXT NOT NULL,
      status TEXT NOT NULL
    )
  `);
  return database;
}

export async function GET() {
  await connection();
  const database = openDatabase();

  try {
    const count = database.prepare("SELECT COUNT(*) AS count FROM users").get() as { count: number };
    if (count.count === 0) {
      database.prepare(`
        INSERT INTO users (initials, name, email, role, shift, last_active, status)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run("JR", "Jessa Ramos", "jessa@seoulmart.example", "Cashier", "Shift 2", "Online now", "Active");
    }
    return Response.json(database.prepare(`
      SELECT id, initials, name, email, role, shift, last_active, status
      FROM users ORDER BY id
    `).all() as User[]);
  } finally {
    database.close();
  }
}
