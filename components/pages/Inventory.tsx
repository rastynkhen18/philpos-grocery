"use client";

import { useState } from "react";
import { Plus, Search, SlidersHorizontal, Upload } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/pos-header";
import { products } from "@/components/pos-data";

export default function Inventory() {
  const [tab,setTab]=useState("All (248)");
  const shown=tab==="Low stock (4)"?products.filter(p=>p[2]<10):tab==="Out of stock (0)"?[]:products;
  return (
    <div className="p-5 lg:p-7">
      <PageHeader title="Inventory" subtitle="248 products" actions={<div className="flex gap-2"><Button variant="outline"><Upload/> Import</Button><Button><Plus/> Add Product</Button></div>} />
      <div className="mb-4 flex gap-2">{["All (248)","Low stock (4)","Out of stock (0)"].map(t=><Button key={t} size="sm" variant={tab===t?"default":"outline"} onClick={()=>setTab(t)}>{t}</Button>)}</div>
      <Card><CardContent className="pt-5"><div className="mb-4 flex justify-between gap-3"><div className="relative max-w-sm flex-1"><Search className="absolute left-3 top-2.5 text-muted-foreground" size={16}/><Input className="pl-9" placeholder="Search product or SKU..."/></div><Button variant="outline"><SlidersHorizontal/> Category: All</Button></div><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-xs text-muted-foreground"><tr>{["Product","SKU","Category","Stock","Price","Status",""].map(h=><th key={h} className="pb-3">{h}</th>)}</tr></thead><tbody>{shown.map(p=><tr key={p[0]} className="border-t"><td className="py-3"><div className="flex items-center gap-2"><span className="text-xl">{p[3]}</span><div><p className="font-medium">{p[0]}</p><p className="text-xs text-muted-foreground">Reorder at 10</p></div></div></td><td>880{p[1]}07</td><td>{p[4]}</td><td>{p[2]}</td><td>₱{p[1]}.00</td><td><Badge variant={p[2]<10?"warning":"success"}>{p[2]<10?"Low stock":"In stock"}</Badge></td><td><Button size="xs" variant="outline">{p[2]<10?"Restock":"Edit"}</Button></td></tr>)}</tbody></table></div></CardContent></Card>
    </div>
  );
}
