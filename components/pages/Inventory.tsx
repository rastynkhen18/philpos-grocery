"use client";

import { useEffect, useState } from "react";
import { Plus, Search, SlidersHorizontal, Upload } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/pos-header";

type Product = {
  id: number;
  name: string;
  price: number;
  stock: number;
  emoji: string;
  category: string;
};

type Category = {
  id: number;
  name: string;
};

const emptyForm = {
  name: "",
  price: "",
  stock: "",
  emoji: "📦",
  category: "",
};

const emojiChoices = ["📦", "🍜", "🥛", "🥬", "🌶️", "🍙", "🍥", "🍚", "🥟", "🍦", "🍌", "🥤", "🍎", "🍞", "🧃", "🥚", "🧀", "🍗", "🍖", "🐟", "🍪", "🍫", "☕", "🧴"];

export default function Inventory() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tab, setTab] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [categoryName, setCategoryName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadInventory() {
      try {
        const [productResponse, categoryResponse] = await Promise.all([
          fetch("/api/products", { cache: "no-store" }),
          fetch("/api/categories", { cache: "no-store" }),
        ]);
        const [productData, categoryData]: [Product[], Category[]] = await Promise.all([
          productResponse.json(),
          categoryResponse.json(),
        ]);
        if (!active) return;
        setProducts(productData);
        setCategories(categoryData);
      } catch {
        if (active) setError("Unable to load inventory.");
      }
    }
    loadInventory();
    const interval = window.setInterval(loadInventory, 3000);
    window.addEventListener("focus", loadInventory);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", loadInventory);
    };
  }, []);

  const shown = products
    .filter((product) => tab === "low" ? product.stock > 0 && product.stock < 10 : tab === "out" ? product.stock === 0 : true)
    .filter((product) => categoryFilter === "All" || product.category === categoryFilter)
    .filter((product) => `${product.name} ${product.category}`.toLowerCase().includes(search.toLowerCase()));

  function openAddProduct() {
    setEditingId(null);
    setForm({ ...emptyForm, category: categories[0]?.name || "" });
    setError("");
    setModalOpen(true);
  }

  function openEditProduct(product: Product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      price: String(product.price),
      stock: String(product.stock),
      emoji: product.emoji,
      category: product.category,
    });
    setError("");
    setModalOpen(true);
  }

  async function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const url = editingId ? `/api/products/${editingId}` : "/api/products";
    const response = await fetch(url, {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "Unable to save product.");
      setSaving(false);
      return;
    }

    setProducts((current) => editingId
      ? current.map((product) => product.id === editingId ? data : product)
      : [data, ...current]);
    setModalOpen(false);
    setSaving(false);
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm(`Delete ${product.name}?`)) return;

    const response = await fetch(`/api/products/${product.id}`, { method: "DELETE" });
    if (!response.ok) {
      const data = await response.json();
      setError(data.error || "Unable to delete product.");
      return;
    }

    setProducts((current) => current.filter((item) => item.id !== product.id));
  }

  async function addCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const response = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: categoryName }),
    });
    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "Unable to add category.");
      setSaving(false);
      return;
    }

    setCategories((current) => [...current, data].sort((a, b) => a.name.localeCompare(b.name)));
    setCategoryName("");
    setSaving(false);
  }

  async function renameCategory(category: Category) {
    const name = window.prompt("Rename category", category.name)?.trim();
    if (!name || name === category.name) return;

    const response = await fetch(`/api/categories/${category.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "Unable to rename category.");
      return;
    }

    setCategories((current) => current.map((item) => item.id === category.id ? data : item));
    setProducts((current) => current.map((product) => product.category === category.name ? { ...product, category: name } : product));
  }

  async function deleteCategory(category: Category) {
    if (!window.confirm(`Delete category ${category.name}?`)) return;

    const response = await fetch(`/api/categories/${category.id}`, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "Unable to delete category.");
      return;
    }

    setCategories((current) => current.filter((item) => item.id !== category.id));
  }

  return (
    <div className="p-5 lg:p-7">
      <PageHeader title="Inventory" subtitle={`${products.length} products`} actions={
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => { setError(""); setCategoryModalOpen(true); }}>Categories</Button>
          <Button variant="outline"><Upload/> Import</Button>
          <Button onClick={openAddProduct}><Plus/> Add Product</Button>
        </div>
      } />
      <div className="mb-4 flex gap-2">
        {[
          ["all", `All (${products.length})`],
          ["low", `Low stock (${products.filter((product) => product.stock > 0 && product.stock < 10).length})`],
          ["out", `Out of stock (${products.filter((product) => product.stock === 0).length})`],
        ].map(([value, label]) => <Button key={value} size="sm" variant={tab === value ? "default" : "outline"} onClick={() => setTab(value)}>{label}</Button>)}
      </div>
      <Card><CardContent className="pt-5">
        <div className="mb-4 flex justify-between gap-3">
          <div className="relative max-w-sm flex-1"><Search className="absolute left-3 top-2.5 text-muted-foreground" size={16}/><Input value={search} onChange={(event) => setSearch(event.target.value)} className="pl-9" placeholder="Search product or category..."/></div>
          <label className="flex items-center gap-2 text-sm"><SlidersHorizontal size={16}/><select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="h-9 rounded-md border border-input bg-background px-3"><option>All</option>{categories.map((category) => <option key={category.id}>{category.name}</option>)}</select></label>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-muted-foreground"><tr>{["Product","SKU","Category","Stock","Price","Status",""].map((heading) => <th key={heading} className="pb-3">{heading}</th>)}</tr></thead>
            <tbody>{shown.map((product) => (
              <tr key={product.id} className="border-t">
                <td className="py-3"><div className="flex items-center gap-2"><span className="text-xl">{product.emoji}</span><div><p className="font-medium">{product.name}</p><p className="text-xs text-muted-foreground">Reorder at 10</p></div></div></td>
                <td>880{String(product.id).padStart(3, "0")}07</td>
                <td>{product.category}</td>
                <td>{product.stock}</td>
                <td>₱{product.price}.00</td>
                <td><Badge variant={product.stock < 10 ? "warning" : "success"}>{product.stock === 0 ? "Out of stock" : product.stock < 10 ? "Low stock" : "In stock"}</Badge></td>
                <td><div className="flex gap-1"><Button size="xs" variant="outline" onClick={() => openEditProduct(product)}>Edit</Button><Button size="xs" variant="outline" onClick={() => deleteProduct(product)}>Delete</Button></div></td>
              </tr>
            ))}</tbody>
          </table>
          {shown.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No products found.</p>}
        </div>
      </CardContent></Card>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogHeader>
          <DialogTitle>{editingId ? "Edit product" : "Add product"}</DialogTitle>
          <DialogDescription>Save product details to the inventory database.</DialogDescription>
        </DialogHeader>
        <form onSubmit={saveProduct} className="space-y-4">
          <label className="block text-sm font-medium">Product name<Input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-1" placeholder="e.g. Korean Rice 5kg" /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium">Price (₱)<Input required min="0" type="number" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} className="mt-1" /></label>
            <label className="block text-sm font-medium">Stock<Input required min="0" type="number" value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} className="mt-1" /></label>
          </div>
          <label className="block text-sm font-medium">Category
            <select required value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="mt-1 h-9 w-full rounded-md border border-input bg-background px-3">
              {categories.length === 0 && <option value="">Add a category first</option>}
              {categories.map((category) => <option key={category.id}>{category.name}</option>)}
            </select>
          </label>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Emoji <span className="ml-2 text-lg">{form.emoji}</span></legend>
            <div className="grid grid-cols-8 gap-1 rounded-md border p-2">
              {emojiChoices.map((emoji) => <button type="button" key={emoji} aria-label={`Select ${emoji}`} onClick={() => setForm({ ...form, emoji })} className={`rounded p-1 text-xl hover:bg-accent ${form.emoji === emoji ? "bg-accent ring-1 ring-primary" : ""}`}>{emoji}</button>)}
            </div>
          </fieldset>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving || categories.length === 0}>{saving ? "Saving..." : "Save product"}</Button>
          </div>
        </form>
      </Dialog>

      <Dialog open={categoryModalOpen} onOpenChange={setCategoryModalOpen}>
        <DialogHeader>
          <DialogTitle>Manage categories</DialogTitle>
          <DialogDescription>Add, rename, or delete product categories.</DialogDescription>
        </DialogHeader>
        <form onSubmit={addCategory} className="flex gap-2">
          <Input required value={categoryName} onChange={(event) => setCategoryName(event.target.value)} placeholder="New category name" />
          <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Add"}</Button>
        </form>
        <div className="max-h-72 space-y-2 overflow-y-auto">
          {categories.map((category) => <div key={category.id} className="flex items-center justify-between rounded-md border px-3 py-2"><span>{category.name}</span><div className="flex gap-1"><Button size="xs" variant="outline" onClick={() => renameCategory(category)}>Rename</Button><Button size="xs" variant="outline" onClick={() => deleteCategory(category)}>Delete</Button></div></div>)}
          {categories.length === 0 && <p className="py-4 text-center text-sm text-muted-foreground">No categories yet.</p>}
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end"><Button variant="outline" onClick={() => setCategoryModalOpen(false)}>Close</Button></div>
      </Dialog>
    </div>
  );
}
