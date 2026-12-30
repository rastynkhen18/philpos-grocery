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

type RouteContext = {
  params: Promise<{ id: string }>;
};

function openDatabase() {
  return new Database(path.join(process.cwd(), "data", "philpos.db"));
}

export async function PUT(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const productId = Number(id);
  const body = await request.json();
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const price = Number(body.price);
  const stock = Number(body.stock);
  const emoji = typeof body.emoji === "string" && body.emoji.trim() ? body.emoji.trim() : "📦";
  const category = typeof body.category === "string" ? body.category.trim() : "";

  if (!Number.isInteger(productId) || productId < 1 || !name || !category || !Number.isFinite(price) || !Number.isFinite(stock) || price < 0 || stock < 0) {
    return Response.json({ error: "Please enter valid product details." }, { status: 400 });
  }

  const database = openDatabase();

  try {
    const result = database
      .prepare("UPDATE products SET name = ?, price = ?, stock = ?, emoji = ?, category = ? WHERE id = ?")
      .run(name, Math.round(price), Math.round(stock), emoji, category, productId);

    if (result.changes === 0) {
      return Response.json({ error: "Product not found." }, { status: 404 });
    }

    return Response.json(database
      .prepare("SELECT id, name, price, stock, emoji, category FROM products WHERE id = ?")
      .get(productId) as Product);
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE constraint failed")) {
      return Response.json({ error: "A product with this name already exists." }, { status: 409 });
    }

    throw error;
  } finally {
    database.close();
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  const productId = Number(id);

  if (!Number.isInteger(productId) || productId < 1) {
    return Response.json({ error: "Invalid product." }, { status: 400 });
  }

  const database = openDatabase();

  try {
    const result = database.prepare("DELETE FROM products WHERE id = ?").run(productId);

    if (result.changes === 0) {
      return Response.json({ error: "Product not found." }, { status: 404 });
    }

    return Response.json({ success: true });
  } finally {
    database.close();
  }
}
