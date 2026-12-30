"use client";

import { useEffect, useMemo, useState } from "react";
import { Banknote, ChevronDown, CreditCard, Minus, Plus, Printer, ScanLine, ShoppingBasket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader } from "@/components/pos-header";
import { cn } from "@/lib/utils";

type Product = {
  id: number;
  name: string;
  price: number;
  stock: number;
  emoji: string;
  category: string;
};

type Receipt = {
  total: number;
  itemCount: number;
  payment: string;
  customerName: string;
};

export default function POS() {
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Record<number, number>>({});
  const [payment, setPayment] = useState("Cash");
  const [cash, setCash] = useState("1500");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [customerName, setCustomerName] = useState("Walk-in");
  const [customerAddress, setCustomerAddress] = useState("");
  const [customerContact, setCustomerContact] = useState("");
  const [customerDetailsOpen, setCustomerDetailsOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadProducts() {
      try {
        const response = await fetch("/api/products", { cache: "no-store" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load products.");
        if (active) setProducts(data);
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Unable to load products.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProducts();
    const interval = window.setInterval(loadProducts, 3000);
    window.addEventListener("focus", loadProducts);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", loadProducts);
    };
  }, []);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(products.map((product) => product.category)))],
    [products],
  );
  const filtered = useMemo(
    () => products.filter((product) =>
      (category === "All" || product.category === category)
      && `${product.name} ${product.id}`.toLowerCase().includes(search.toLowerCase())
      && product.stock > 0),
    [category, products, search],
  );
  const items = products
    .filter((product) => cart[product.id])
    .map((product) => ({ ...product, qty: cart[product.id] }));
  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  function addToCart(product: Product) {
    if (cart[product.id] >= product.stock) return;
    setCart((current) => ({ ...current, [product.id]: (current[product.id] || 0) + 1 }));
  }

  function updateQuantity(product: Product, change: number) {
    setCart((current) => {
      const quantity = Math.max(0, Math.min(product.stock, (current[product.id] || 0) + change));
      const next = { ...current };
      if (quantity === 0) delete next[product.id];
      else next[product.id] = quantity;
      return next;
    });
  }

  async function completeSale() {
    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payment,
          customerName,
          customerAddress,
          customerContact,
          items: items.map((item) => ({ productId: item.id, quantity: item.qty })),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to complete sale.");

      setReceipt({ total, itemCount: items.reduce((count, item) => count + item.qty, 0), payment, customerName: customerName.trim() || "Walk-in" });
      setProducts((current) => current.map((product) => ({
        ...product,
        stock: product.stock - (cart[product.id] || 0),
      })));
      setCart({});
      setOpen(true);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to complete sale.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-5 lg:p-7">
      <PageHeader title="POS" subtitle="Scan a barcode or tap a product" />
      {error && <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      <div className="grid gap-5 xl:grid-cols-[1fr_330px]">
        <section>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {categories.map((item) => <Button key={item} size="sm" variant={category === item ? "default" : "outline"} onClick={() => setCategory(item)}>{item}</Button>)}
            </div>
            <div className="w-full sm:w-64"><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search or scan barcode..." /></div>
          </div>
          {loading ? <p className="py-16 text-center text-sm text-muted-foreground">Loading products...</p> : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {filtered.map((product) => (
                <Card key={product.id} className="cursor-pointer transition hover:border-primary" onClick={() => addToCart(product)}>
                  <CardContent className="pt-4">
                    <div className="flex h-16 items-center justify-center text-4xl">{product.emoji}</div>
                    <p className="mt-2 text-sm font-semibold">{product.name}</p>
                    <p className={cn("text-xs", product.stock < 10 ? "text-amber-600" : "text-muted-foreground")}>{product.stock} in stock</p>
                    <div className="mt-2 flex items-center justify-between"><b>₱{product.price}</b><Plus size={16} /></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
          {!loading && filtered.length === 0 && <p className="py-16 text-center text-sm text-muted-foreground">No available products found.</p>}
        </section>

        <Card className="flex flex-col xl:h-[calc(100vh-8.5rem)] xl:min-h-[560px] xl:max-h-[760px]">
          <CardHeader className="shrink-0"><CardTitle>Checkout</CardTitle></CardHeader>
          <CardContent className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-40 flex-1 space-y-3 overflow-y-auto pr-1">
              {items.length === 0
                ? <p className="py-16 text-center text-sm text-muted-foreground">Tap products to add to order</p>
                : items.map((item) => (
                  <div key={item.id} className="flex items-center gap-2">
                    <span className="text-xl">{item.emoji}</span>
                    <div className="flex-1"><p className="text-sm font-medium">{item.name}</p><p className="text-xs text-muted-foreground">₱{item.price} each</p></div>
                    <Button size="icon-xs" variant="outline" onClick={() => updateQuantity(item, -1)}><Minus /></Button>
                    <span className="w-5 text-center text-sm">{item.qty}</span>
                    <Button size="icon-xs" variant="outline" onClick={() => updateQuantity(item, 1)} disabled={item.qty >= item.stock}><Plus /></Button>
                    <b>₱{item.price * item.qty}</b>
                  </div>
                ))}
            </div>
            <div className="shrink-0">
              <details className="border-t pt-4" open={customerDetailsOpen} onToggle={(event) => setCustomerDetailsOpen(event.currentTarget.open)}>
                <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold">
                  <span>Customer details</span>
                  <ChevronDown className={cn("size-4 transition-transform", customerDetailsOpen && "rotate-180")} />
                </summary>
                <div className="space-y-2 pt-3">
                  <Input value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="Customer name (default: Walk-in)" />
                  <Input value={customerAddress} onChange={(event) => setCustomerAddress(event.target.value)} placeholder="Address (optional)" />
                  <Input value={customerContact} onChange={(event) => setCustomerContact(event.target.value)} placeholder="Contact number (optional)" />
                </div>
              </details>
              <div className="space-y-2 border-t pt-4 text-sm">
                <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>₱{(total / 1.12).toFixed(2)}</span></div>
                <div className="flex justify-between text-muted-foreground"><span>VAT (12%)</span><span>₱{(total - total / 1.12).toFixed(2)}</span></div>
                <div className="flex justify-between border-t pt-3 text-xl font-bold"><span>Total</span><span>₱{total.toLocaleString()}.00</span></div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {[{ label: "Cash", icon: Banknote }, { label: "Card", icon: CreditCard }, { label: "Scan", icon: ScanLine }].map(({ label, icon: Icon }) => (
                  <Button key={label} variant="outline" onClick={() => setPayment(label)} className={cn("h-20 flex-col gap-1 rounded-xl border transition", payment === label ? "border-primary bg-background text-foreground shadow-sm" : "border-gray-200 bg-gray-50 text-muted-foreground hover:bg-gray-100")}>
                    <Icon className="size-5" /><span>{label}</span>
                  </Button>
                ))}
              </div>
              {payment === "Cash" && <div className="mt-3"><label className="text-xs">Cash received</label><Input value={cash} onChange={(event) => setCash(event.target.value)} className="mt-1" /></div>}
              <div className="mt-3 flex justify-between text-sm"><span>Change</span><b>₱{Math.max(0, +cash - total).toFixed(2)}</b></div>
              <Button className="mt-4 w-full" disabled={!items.length || saving} onClick={completeSale}>{saving ? "Saving sale..." : "Complete Sale"}</Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogHeader><DialogTitle>Sale complete</DialogTitle><DialogDescription>Receipt is ready for printing.</DialogDescription></DialogHeader>
        <div className="rounded-lg border p-5 text-center"><ShoppingBasket className="mx-auto mb-3" /><p className="text-2xl font-bold">₱{receipt ? receipt.total.toLocaleString() : total}.00</p><p className="text-sm text-muted-foreground">{receipt?.payment || payment} • {receipt?.itemCount || items.length} items</p><p className="mt-2 text-sm">{receipt?.customerName || customerName.trim() || "Walk-in"}</p></div>
        <div className="mt-5 flex justify-end gap-2"><Button variant="outline" onClick={() => setOpen(false)}>Close</Button><Button onClick={() => window.print()}><Printer /> Print Receipt</Button></div>
      </Dialog>
    </div>
  );
}
