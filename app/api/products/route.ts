import Database from "better-sqlite3";
import path from "node:path";

type Product = {
  id: number;
  name: string;
  price: number;
  stock: number;
  emoji: string;
  category: string;
};

function openDatabase() {
  return new Database(path.join(process.cwd(), "data", "philpos.db"));
}

export async function GET() {
  const database = openDatabase();

  try {
    const products = database
      .prepare("SELECT id, name, price, stock, emoji, category FROM products ORDER BY id DESC")
      .all() as Product[];

    return Response.json(products);
  } finally {
    database.close();
  }
}

export async function POST(request: Request) {
  const body = await request.json();
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const price = Number(body.price);
  const stock = Number(body.stock);
  const emoji = typeof body.emoji === "string" && body.emoji.trim() ? body.emoji.trim() : "📦";
  const category = typeof body.category === "string" ? body.category.trim() : "";

  if (!name || !category || !Number.isFinite(price) || !Number.isFinite(stock) || price < 0 || stock < 0) {
    return Response.json({ error: "Please enter a valid product name, category, price, and stock." }, { status: 400 });
  }

  const database = openDatabase();

  try {
    const result = database
      .prepare("INSERT INTO products (name, price, stock, emoji, category) VALUES (?, ?, ?, ?, ?)")
      .run(name, Math.round(price), Math.round(stock), emoji, category);
    const product = database
      .prepare("SELECT id, name, price, stock, emoji, category FROM products WHERE id = ?")
      .get(result.lastInsertRowid) as Product;

    return Response.json(product, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE constraint failed")) {
      return Response.json({ error: "A product with this name already exists." }, { status: 409 });
    }

    throw error;
  } finally {
    database.close();
  }
}
