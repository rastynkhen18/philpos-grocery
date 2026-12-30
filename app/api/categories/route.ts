import Database from "better-sqlite3";
import path from "node:path";

type Category = {
  id: number;
  name: string;
};

function openDatabase() {
  const database = new Database(path.join(process.cwd(), "data", "philpos.db"));
  database.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE
    )
  `);
  return database;
}

export async function GET() {
  const database = openDatabase();

  try {
    const categories = database.prepare("SELECT id, name FROM categories ORDER BY name").all() as Category[];
    return Response.json(categories);
  } finally {
    database.close();
  }
}

export async function POST(request: Request) {
  const body = await request.json();
  const name = typeof body.name === "string" ? body.name.trim() : "";

  if (!name) {
    return Response.json({ error: "Please enter a category name." }, { status: 400 });
  }

  const database = openDatabase();

  try {
    const result = database.prepare("INSERT INTO categories (name) VALUES (?)").run(name);
    return Response.json(database.prepare("SELECT id, name FROM categories WHERE id = ?").get(result.lastInsertRowid) as Category, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE constraint failed")) {
      return Response.json({ error: "A category with this name already exists." }, { status: 409 });
    }
    throw error;
  } finally {
    database.close();
  }
}
