import Database from "better-sqlite3";
import path from "node:path";
import { connection } from "next/server";

function openDatabase() {
  const database = new Database(path.join(process.cwd(), "data", "philpos.db"));
  database.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `);
  return database;
}

export async function GET() {
  await connection();
  const database = openDatabase();

  try {
    const rows = database.prepare("SELECT key, value FROM settings").all() as Array<{ key: string; value: string }>;
    return Response.json(Object.fromEntries(rows.map((row) => [row.key, row.value])));
  } finally {
    database.close();
  }
}

export async function PUT(request: Request) {
  const body = await request.json() as Record<string, unknown>;
  const database = openDatabase();

  try {
    const save = database.prepare(`
      INSERT INTO settings (key, value) VALUES (?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value
    `);
    const transaction = database.transaction(() => {
      for (const [key, value] of Object.entries(body)) {
        save.run(key, typeof value === "string" ? value : JSON.stringify(value));
      }
    });
    transaction();
    return Response.json({ success: true });
  } finally {
    database.close();
  }
}
