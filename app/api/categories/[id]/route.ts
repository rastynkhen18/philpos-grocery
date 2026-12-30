import Database from "better-sqlite3";
import path from "node:path";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function openDatabase() {
  return new Database(path.join(process.cwd(), "data", "philpos.db"));
}

export async function PUT(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const categoryId = Number(id);
  const body = await request.json();
  const name = typeof body.name === "string" ? body.name.trim() : "";

  if (!Number.isInteger(categoryId) || categoryId < 1 || !name) {
    return Response.json({ error: "Please enter a valid category name." }, { status: 400 });
  }

  const database = openDatabase();

  try {
    const current = database.prepare("SELECT name FROM categories WHERE id = ?").get(categoryId) as { name: string } | undefined;
    if (!current) {
      return Response.json({ error: "Category not found." }, { status: 404 });
    }

    const result = database.prepare("UPDATE categories SET name = ? WHERE id = ?").run(name, categoryId);
    if (result.changes) {
      database.prepare("UPDATE products SET category = ? WHERE category = ?").run(name, current.name);
    }

    return Response.json({ id: categoryId, name });
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE constraint failed")) {
      return Response.json({ error: "A category with this name already exists." }, { status: 409 });
    }
    throw error;
  } finally {
    database.close();
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  const categoryId = Number(id);

  if (!Number.isInteger(categoryId) || categoryId < 1) {
    return Response.json({ error: "Invalid category." }, { status: 400 });
  }

  const database = openDatabase();

  try {
    const category = database.prepare("SELECT name FROM categories WHERE id = ?").get(categoryId) as { name: string } | undefined;
    if (!category) {
      return Response.json({ error: "Category not found." }, { status: 404 });
    }

    const productCount = database.prepare("SELECT COUNT(*) AS count FROM products WHERE category = ?").get(category.name) as { count: number };
    if (productCount.count > 0) {
      return Response.json({ error: "Move or delete products in this category before deleting it." }, { status: 409 });
    }

    database.prepare("DELETE FROM categories WHERE id = ?").run(categoryId);
    return Response.json({ success: true });
  } finally {
    database.close();
  }
}
