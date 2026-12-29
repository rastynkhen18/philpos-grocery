"use client";

import { useMemo, useState } from "react";
import { Banknote, CreditCard, Minus, Plus, Printer, ScanLine, ShoppingBasket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader } from "@/components/pos-header";
import { products } from "@/components/pos-data";
import { cn } from "@/lib/utils";

export default function POS() {
  const [category,setCategory]=useState("All"),[search,setSearch]=useState(""),[cart,setCart]=useState<Record<string,number>>({}),[payment,setPayment]=useState("Cash"),[cash,setCash]=useState("1500"),[open,setOpen]=useState(false);
  const filtered=useMemo(()=>products.filter(p=>(category==="All"||p[4]===category)&&p[0].toLowerCase().includes(search.toLowerCase())),[category,search]);
  const items=products.filter(p=>cart[p[0]]).map(p=>({name:p[0],price:p[1],emoji:p[3],qty:cart[p[0]]}));
  const total=items.reduce((sum,p)=>sum+p.price*p.qty,0);
  return (
    <div className="p-5 lg:p-7">
      <PageHeader title="POS" subtitle="Scan a barcode or tap a product" />
      <div className="grid gap-5 xl:grid-cols-[1fr_330px]">
        <section><div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div className="flex flex-wrap gap-2">{["All","Noodles","Drinks","Kimchi & Sauces","Frozen","Snacks"].map(c=><Button key={c} size="sm" variant={category===c?"default":"outline"} onClick={()=>setCategory(c)}>{c}</Button>)}</div><div className="w-full sm:w-64"><Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search or scan barcode..."/></div></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">{filtered.map(p=><Card key={p[0]} className="cursor-pointer transition hover:border-primary" onClick={()=>setCart(c=>({...c,[p[0]]:(c[p[0]]||0)+1}))}><CardContent className="pt-4"><div className="flex h-16 items-center justify-center text-4xl">{p[3]}</div><p className="mt-2 text-sm font-semibold">{p[0]}</p><p className={cn("text-xs",p[2]<10?"text-amber-600":"text-muted-foreground")}>{p[2]} in stock</p><div className="mt-2 flex items-center justify-between"><b>₱{p[1]}</b><Plus size={16}/></div></CardContent></Card>)}</div></section>
        <Card className="flex flex-col xl:h-[calc(100vh-8.5rem)] xl:min-h-[560px] xl:max-h-[760px]"><CardHeader className="shrink-0"><CardTitle>Checkout</CardTitle></CardHeader><CardContent className="flex min-h-0 flex-1 flex-col"><div className="min-h-40 flex-1 space-y-3 overflow-y-auto pr-1">{items.length===0?<p className="py-16 text-center text-sm text-muted-foreground">Tap products to add to order</p>:items.map(p=><div key={p.name} className="flex items-center gap-2"><span className="text-xl">{p.emoji}</span><div className="flex-1"><p className="text-sm font-medium">{p.name}</p><p className="text-xs text-muted-foreground">₱{p.price} each</p></div><Button size="icon-xs" variant="outline" onClick={()=>setCart(c=>({...c,[p.name]:Math.max(0,(c[p.name]||0)-1)}))}><Minus/></Button><span className="w-5 text-center text-sm">{p.qty}</span><Button size="icon-xs" variant="outline" onClick={()=>setCart(c=>({...c,[p.name]:c[p.name]+1}))}><Plus/></Button><b>₱{p.price*p.qty}</b></div>)}</div><div className="shrink-0"><div className="space-y-2 border-t pt-4 text-sm"><div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>₱{(total/1.12).toFixed(2)}</span></div><div className="flex justify-between text-muted-foreground"><span>VAT (12%)</span><span>₱{(total-total/1.12).toFixed(2)}</span></div>        <div className="flex justify-between border-t pt-3 text-xl font-bold"><span>Total</span><span>₱{total.toLocaleString()}.00</span></div></div><div className="mt-4 grid grid-cols-3 gap-2">{[{label:"Cash",icon:Banknote},{label:"Card",icon:CreditCard},{label:"Scan",icon:ScanLine}].map(({label,icon:Icon})=>        <Button key={label} variant="outline" onClick={()=>setPayment(label)} className={cn("h-20 flex-col gap-1 rounded-xl border transition",payment===label?"border-primary bg-background text-foreground shadow-sm":"border-gray-200 bg-gray-50 text-muted-foreground hover:bg-gray-100")}><Icon className="size-5"/><span>{label}</span></Button>)}</div>{payment==="Cash"&&<div className="mt-3"><label className="text-xs">Cash received</label><Input value={cash} onChange={e=>setCash(e.target.value)} className="mt-1"/></div>}<div className="mt-3 flex justify-between text-sm"><span>Change</span><b>₱{Math.max(0,+cash-total).toFixed(2)}</b></div><Button className="mt-4 w-full" disabled={!items.length} onClick={()=>setOpen(true)}>Complete Sale</Button></div></CardContent></Card>
      </div>
      <Dialog open={open} onOpenChange={setOpen}><DialogHeader><DialogTitle>Sale complete</DialogTitle><DialogDescription>Receipt is ready for printing.</DialogDescription></DialogHeader><div className="rounded-lg border p-5 text-center"><ShoppingBasket className="mx-auto mb-3"/><p className="text-2xl font-bold">₱{total.toLocaleString()}.00</p><p className="text-sm text-muted-foreground">{payment} • {items.length} items</p></div><div className="mt-5 flex justify-end gap-2"><Button variant="outline" onClick={()=>setOpen(false)}>Close</Button><Button onClick={()=>window.print()}><Printer/> Print Receipt</Button></div></Dialog>
    </div>
  );
}
