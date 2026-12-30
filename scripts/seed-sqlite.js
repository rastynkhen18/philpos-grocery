const Database = require("better-sqlite3");
const fs = require("node:fs");
const path = require("node:path");


const dataDirectory = path.join(__dirname, "..", "data");
const databasePath = path.join(dataDirectory, "philpos.db");
fs.mkdirSync(dataDirectory, { recursive: true });

const database = new Database(databasePath);
database.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    price INTEGER NOT NULL,
    stock INTEGER NOT NULL,
    emoji TEXT NOT NULL,
    category TEXT NOT NULL
  )
`);
database.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
  )
`);
database.exec(`
  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice TEXT NOT NULL UNIQUE,
    time TEXT NOT NULL,
    customer TEXT NOT NULL,
    items INTEGER NOT NULL,
    payment TEXT NOT NULL,
    status TEXT NOT NULL,
    amount TEXT NOT NULL
  )
`);
const transactionColumns = database.prepare("PRAGMA table_info(transactions)").all();
const transactionColumnNames = new Set(transactionColumns.map((column) => column.name));
if (!transactionColumnNames.has("customer_name")) database.exec("ALTER TABLE transactions ADD COLUMN customer_name TEXT");
if (!transactionColumnNames.has("customer_address")) database.exec("ALTER TABLE transactions ADD COLUMN customer_address TEXT");
if (!transactionColumnNames.has("customer_contact")) database.exec("ALTER TABLE transactions ADD COLUMN customer_contact TEXT");

database.transaction(() => {
  database.exec("DELETE FROM products");
  const insert = database.prepare(`
    INSERT INTO products (name, price, stock, emoji, category)
    VALUES (?, ?, ?, ?, ?)
  `);
  products.forEach((product) => insert.run(...product));
})();

database.transaction(() => {
  database.exec("DELETE FROM categories");
  const insert = database.prepare("INSERT INTO categories (name) VALUES (?)");
  [...new Set(products.map((product) => product[4]))].forEach((category) => insert.run(category));
})();

database.transaction(() => {
  database.exec("DELETE FROM transactions");
  const insert = database.prepare(`
    INSERT INTO transactions (invoice, time, customer, items, payment, status, amount)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  transactions.forEach((transaction) => insert.run(...transaction));
})();

console.log(`Seeded ${products.length} products and ${transactions.length} transactions into ${databasePath}`);
database.close();
