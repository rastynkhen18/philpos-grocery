import Database from "better-sqlite3";
import path from "node:path";

type SaleItem = {
  productId: number;
  quantity: number;
};

type SaleBody = {
  items?: SaleItem[];
  payment?: string;
  amount?: number;
  customerName?: string;
  customerAddress?: string;
  customerContact?: string;
};

function openDatabase() {
  const database = new Database(path.join(process.cwd(), "data", "philpos.db"));
  const transactionColumns = database.prepare("PRAGMA table_info(transactions)").all() as Array<{ name: string }>;
  const columnNames = new Set(transactionColumns.map((column) => column.name));
  if (!columnNames.has("customer_name")) database.exec("ALTER TABLE transactions ADD COLUMN customer_name TEXT");
  if (!columnNames.has("customer_address")) database.exec("ALTER TABLE transactions ADD COLUMN customer_address TEXT");
  if (!columnNames.has("customer_contact")) database.exec("ALTER TABLE transactions ADD COLUMN customer_contact TEXT");
  database.exec(`
    CREATE TABLE IF NOT EXISTS sale_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      transaction_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      product_name TEXT NOT NULL,
      price INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      line_total INTEGER NOT NULL,
      FOREIGN KEY (transaction_id) REFERENCES transactions(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    )
  `);
  return database;
}

export async function POST(request: Request) {
  const body = await request.json() as SaleBody;
  const items = Array.isArray(body.items) ? body.items : [];
  const payment = typeof body.payment === "string" ? body.payment.trim() : "";
  const customerName = typeof body.customerName === "string" && body.customerName.trim()
    ? body.customerName.trim()
    : "Walk-in";
  const customerAddress = typeof body.customerAddress === "string" ? body.customerAddress.trim() : "";
  const customerContact = typeof body.customerContact === "string" ? body.customerContact.trim() : "";

  if (items.length === 0 || !payment) {
    return Response.json({ error: "Please add at least one item and choose a payment method." }, { status: 400 });
  }

  if (items.some((item) => !Number.isInteger(item.productId) || item.productId < 1 || !Number.isInteger(item.quantity) || item.quantity < 1)) {
    return Response.json({ error: "Invalid sale item." }, { status: 400 });
  }

  const database = openDatabase();

  try {
    const saveSale = database.transaction(() => {
      const productStatement = database.prepare("SELECT id, name, price, stock FROM products WHERE id = ?");
      const updateStockStatement = database.prepare("UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?");
      const insertTransactionStatement = database.prepare(`
        INSERT INTO transactions (invoice, time, customer, customer_name, customer_address, customer_contact, items, payment, status, amount)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const insertSaleItemStatement = database.prepare(`
        INSERT INTO sale_items (transaction_id, product_id, product_name, price, quantity, line_total)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      let total = 0;
      let itemCount = 0;
      const validatedItems: Array<{ id: number; name: string; price: number; quantity: number }> = [];

      for (const item of items) {
        const product = productStatement.get(item.productId) as { id: number; name: string; price: number; stock: number } | undefined;
        if (!product) {
          throw new Error("Product not found.");
        }
        if (product.stock < item.quantity) {
          throw new Error(`Not enough stock for ${product.name}.`);
        }

        const updateResult = updateStockStatement.run(item.quantity, product.id, item.quantity);
        if (updateResult.changes === 0) {
          throw new Error(`Not enough stock for ${product.name}.`);
        }

        total += product.price * item.quantity;
        itemCount += item.quantity;
        validatedItems.push({ id: product.id, name: product.name, price: product.price, quantity: item.quantity });
      }

      const now = new Date();
      const invoice = `#INV-${now.getTime()}`;
      const time = now.toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit" });
      const transactionResult = insertTransactionStatement.run(
        invoice,
        time,
        customerName,
        customerName,
        customerAddress,
        customerContact,
        itemCount,
        payment,
        "Paid",
        total.toFixed(2),
      );
      const transactionId = Number(transactionResult.lastInsertRowid);

      for (const item of validatedItems) {
        insertSaleItemStatement.run(transactionId, item.id, item.name, item.price, item.quantity, item.price * item.quantity);
      }

      return { invoice, time, itemCount, total, payment };
    });

    return Response.json(saveSale());
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to save sale.";
    const status = message.includes("not found") || message.includes("stock") ? 409 : 500;
    return Response.json({ error: message }, { status });
  } finally {
    database.close();
  }
}
