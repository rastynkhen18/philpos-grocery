"use client";

import { useEffect, useState } from "react";
import { Check, Store, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { PageHeader } from "@/components/pos-header";

export default function Settings() {
  const [tab,setTab]=useState("Store"),[saved,setSaved]=useState(false);
  const [toggles,setToggles]=useState<Record<string,boolean>>({"Cash":true,"GCash":true,"Maya":true,"Card":true,"Low stock alert":true,"Daily sales summary":true,"Require manager PIN":true,"Print automatically":true,"Show logo":true});
  const [storeFields,setStoreFields]=useState<Record<string,string>>({
    "Store name":"Seoul Mart","Branch":"Main Branch","Address":"123 Sample Street, Quezon City","Contact number":"0900 000 0000","Email":"hello@seoulmart.example","Currency":"Philippine Peso (₱)",
  });
  useEffect(() => {
    let active=true;
    async function loadSettings() {
      const response=await fetch("/api/settings",{cache:"no-store"});
      if (!response.ok) return;
      const data=await response.json();
      if (!active) return;
      setStoreFields(current=>({...current,...data}));
      const toggleNames=["Cash","GCash","Maya","Card","Low stock alert","Daily sales summary","Require manager PIN","Print automatically","Show logo"];
      const parsedToggles=Object.entries(data).filter(([key])=>toggleNames.includes(key));
      if (parsedToggles.length) setToggles(current=>({...current,...Object.fromEntries(parsedToggles.map(([key,value])=>[key,value==="true"]))}));
    }
    loadSettings();
    const interval=window.setInterval(loadSettings,3000);
    window.addEventListener("focus",loadSettings);
    return()=>{active=false;window.clearInterval(interval);window.removeEventListener("focus",loadSettings);};
  }, []);
  const tabs=["Store","Payments","Receipt","Tax & Alerts","Appearance"];
  const toggle=(name:string)=><div key={name} className="flex items-center justify-between py-4"><div><p className="text-sm font-medium">{name}</p><p className="text-xs text-muted-foreground">Configure this option</p></div><Switch checked={!!toggles[name]} onCheckedChange={v=>setToggles(s=>({...s,[name]:v}))}/></div>;
  return (
    <div className="p-5 lg:p-7">
      <PageHeader title="Settings" subtitle="Store, payment, receipt and appearance preferences" actions={<Button onClick={async()=>{await fetch("/api/settings",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({...storeFields,...toggles})});setSaved(true);setTimeout(()=>setSaved(false),1500)}}><Check/> {saved?"Changes saved":"Save Changes"}</Button>} />
      <div className="mb-5 flex flex-wrap gap-2">{tabs.map(t=><Button key={t} size="sm" variant={tab===t?"default":"outline"} onClick={()=>setTab(t)}>{t}</Button>)}</div>
      {tab==="Store"&&<Card className="max-w-2xl"><CardHeader><CardTitle>Store Information</CardTitle></CardHeader><CardContent className="space-y-4">{Object.entries(storeFields).map(([label,value])=><label key={label} className="block text-sm font-medium">{label}<Input className="mt-1" value={value} onChange={event=>setStoreFields(current=>({...current,[label]:event.target.value}))}/></label>)}</CardContent></Card>}
      {tab==="Payments"&&<Card className="max-w-2xl"><CardHeader><CardTitle>Payment Methods</CardTitle></CardHeader><CardContent className="divide-y">{["Cash","GCash","Maya","Card","Store credit"].map(toggle)}</CardContent></Card>}
      {tab==="Receipt"&&<div className="grid gap-5 lg:grid-cols-2"><Card><CardHeader><CardTitle>Receipt Options</CardTitle></CardHeader><CardContent className="space-y-4"><label className="block text-sm font-medium">Header message<Input defaultValue="Thank you! 감사합니다"/></label><label className="block text-sm font-medium">Footer message<Input defaultValue="Please come again"/></label><label className="block text-sm font-medium">Paper size<Input defaultValue="80 mm thermal"/></label>{["Print automatically","Show logo"].map(toggle)}</CardContent></Card><Card><CardHeader><CardTitle>Preview</CardTitle></CardHeader><CardContent><div className="mx-auto max-w-xs rounded border p-5 text-center text-xs"><b>Seoul Mart</b><p>Main Branch</p><p className="my-3">Thank you! 감사합니다</p>{[["2 × Shin Ramyun","560.00"],["3 × Chamisul Soju","360.00"],["1 × Napa Kimchi","220.00"],["4 × Banana Milk","260.00"]].map(r=><div key={r[0]} className="flex justify-between"><span>{r[0]}</span><span>₱{r[1]}</span></div>)}<div className="mt-3 flex justify-between border-t pt-2 font-bold"><span>TOTAL</span><span>₱1,400.00</span></div></div></CardContent></Card></div>}
      {tab==="Tax & Alerts"&&<div className="grid gap-5 lg:grid-cols-2"><Card><CardHeader><CardTitle>Tax</CardTitle></CardHeader><CardContent className="space-y-4"><label className="block text-sm font-medium">VAT rate<Input defaultValue="12%"/></label><label className="block text-sm font-medium">Price display<Input defaultValue="VAT included in price"/></label><label className="block text-sm font-medium">TIN<Input defaultValue="000-000-000-000"/></label></CardContent></Card><Card><CardHeader><CardTitle>Alerts and Security</CardTitle></CardHeader><CardContent className="divide-y">{["Low stock alert","Daily sales summary","Require manager PIN"].map(toggle)}</CardContent></Card></div>}
      {tab==="Appearance"&&<div className="grid gap-5 lg:grid-cols-2"><Card><CardHeader><CardTitle>Store Logo</CardTitle></CardHeader><CardContent><div className="flex h-40 flex-col items-center justify-center rounded border border-dashed"><Store/><p className="mt-2 text-sm font-medium">Drag and drop your logo here</p><Button size="sm" variant="outline" className="mt-2"><Upload/> Upload Logo</Button></div></CardContent></Card><Card><CardHeader><CardTitle>Theme Color</CardTitle></CardHeader><CardContent><div className="flex gap-3">{["#18181b","#059669","#2563eb","#dc2626","#9333ea","#f97316"].map(c=><button key={c} aria-label={`Theme ${c}`} className="size-8 rounded-full" style={{background:c}}/>)}</div><label className="mt-5 block text-sm font-medium">Custom color<Input defaultValue="#18181b" className="mt-1"/></label></CardContent></Card></div>}
    </div>
  );
}
