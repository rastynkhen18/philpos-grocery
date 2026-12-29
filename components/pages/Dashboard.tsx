"use client";

import { useRef, useState } from "react";
import { CalendarDays, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/pos-header";
import { products, transactions } from "@/components/pos-data";

export default function Dashboard({ setPage }: { setPage: (page: "POS" | "Transactions") => void }) {
  const todayDate=new Date();
  const today=todayDate.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"});
  const [period,setPeriod]=useState("Today");
  const [calendarOpen,setCalendarOpen]=useState(false);
  const [selectedDate,setSelectedDate]=useState("");
  const [dateField,setDateField]=useState(today);
  const dateInputRef=useRef<HTMLInputElement>(null);
  const selectPeriod=(option:string)=>{
    setPeriod(option);
    setSelectedDate("");
    if(option==="All") setDateField("");
    else if(option==="Today") setDateField(today);
    else if(option==="This week"){
      const start=new Date(todayDate);
      start.setDate(start.getDate()-((start.getDay()+6)%7));
      const end=new Date(start);
      end.setDate(start.getDate()+6);
      setDateField(`${start.toLocaleDateString("en-US",{month:"short",day:"numeric"})} - ${end.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}`);
    }else if(option==="This month") setDateField(todayDate.toLocaleDateString("en-US",{month:"long",year:"numeric"}));
    else if(option==="This year") setDateField(String(todayDate.getFullYear()));
    else if(option==="Last year") setDateField(String(todayDate.getFullYear()-1));
  };
  const stats = [["Today's Sales","₱48,250","+12.5% vs. yesterday"],["Transactions","156","+8.2% vs. yesterday"],["Pending Payments","₱1,240","3 transactions to follow up"],["Low Stock Items","4","Action: restock needed"]];
  return (
    <div className="p-5 lg:p-7">
      <PageHeader title="Dashboard" subtitle={today} actions={<div className="flex gap-2"><div className="relative"><Button variant="outline" onClick={()=>setCalendarOpen(!calendarOpen)}><CalendarDays/> {period}</Button>{calendarOpen&&<div className="absolute right-0 z-50 mt-2 w-48 rounded-lg border bg-popover p-2 text-popover-foreground shadow-lg"><p className="px-2 py-1 text-xs font-medium text-muted-foreground">Sales period</p>{["All","Today","This week","This month","This year","Last year"].map(option=><button key={option} className={`w-full rounded-md px-2 py-2 text-left text-sm hover:bg-accent ${period===option?"bg-accent font-medium":""}`} onClick={()=>{selectPeriod(option);setCalendarOpen(false)}}>{option}</button>)}<div className="mt-2 border-t pt-2"><label className="block px-2 pb-1 text-xs font-medium text-muted-foreground">Choose date</label><div className="relative mx-2">{period==="All"?<input type="date" aria-label="Choose date" className="w-full rounded-md border bg-background px-2 py-1.5 text-sm" value={selectedDate} onChange={e=>{setSelectedDate(e.target.value);if(e.target.value){const customDate=new Date(`${e.target.value}T00:00:00`).toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"});setPeriod(customDate);setDateField(customDate);setCalendarOpen(false)}}} />:<><input readOnly value={dateField} onClick={()=>dateInputRef.current?.showPicker()} className="w-full cursor-pointer rounded-md border bg-background px-2 py-1.5 text-sm" /><input ref={dateInputRef} type="date" aria-label="Choose date" className="absolute inset-0 cursor-pointer opacity-0" value={selectedDate} onClick={e=>e.currentTarget.showPicker()} onChange={e=>{setSelectedDate(e.target.value);if(e.target.value){const customDate=new Date(`${e.target.value}T00:00:00`).toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"});setPeriod(customDate);setDateField(customDate);setCalendarOpen(false)}}} /></>}</div></div></div>}</div><Button onClick={()=>setPage("POS")}><Plus/> New Sale</Button></div>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map(([title,value,note],i)=><Card key={title}><CardContent className="pt-5"><p className="text-sm text-muted-foreground">{title}</p><p className="mt-2 text-2xl font-bold">{value}</p><p className={`mt-1 text-xs ${i<2?"text-emerald-600":"text-amber-600"}`}>{note}</p></CardContent></Card>)}</div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[2fr_1fr]">
        <Card><CardHeader><CardTitle>Sales by Hour</CardTitle><p className="text-xs text-muted-foreground">Peak at 12 PM • today so far</p></CardHeader><CardContent><div className="flex h-52 items-end gap-4">{[2.5,3.5,4.2,5.3,7,6.5,5.2,5.7,4.7].map((h,i)=><div key={i} className="flex flex-1 flex-col items-center gap-2"><div className="w-full rounded-t bg-black" style={{height:h*24}}/><span className="text-[10px] text-muted-foreground">{i+8}AM</span></div>)}</div></CardContent></Card>
        <Card><CardHeader><CardTitle>Payment Methods</CardTitle><p className="text-xs text-muted-foreground">Share of today&apos;s sales</p></CardHeader><CardContent className="space-y-4">{[["Cash","46%","₱22,195"],["GCash","31%","₱14,958"],["Card","17%","₱8,202"],["Maya","6%","₱2,895"]].map(([name,pct,total])=><div key={name}><div className="flex justify-between text-sm"><b>{name}</b><span>{pct} <b className="ml-3">{total}</b></span></div><div className="mt-1 h-2 rounded bg-muted"><div className="h-full rounded bg-black" style={{width:pct}}/></div></div>)}</CardContent></Card>
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[2fr_1fr]">
        <Card><CardHeader className="flex-row items-center justify-between"><CardTitle>Recent Transactions</CardTitle><Button variant="ghost" size="sm" onClick={()=>setPage("Transactions")}>View all <ChevronRight/></Button></CardHeader><CardContent><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-xs text-muted-foreground"><tr>{["Invoice","Time","Customer","Items","Payment","Status","Amount"].map(h=><th key={h} className="pb-3">{h}</th>)}</tr></thead><tbody>{transactions.map(r=><tr key={r[0]} className="border-t"><td className="py-3 font-semibold">{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td><td>{r[3]}</td><td>{r[4]}</td><td><Badge variant={r[5]==="Paid"?"success":r[5]==="Refunded"?"destructive":"warning"}>{r[5]}</Badge></td><td className="font-semibold">₱{r[6]}</td></tr>)}</tbody></table></div></CardContent></Card>
        <Card><CardHeader><CardTitle>Top Products</CardTitle><p className="text-xs text-muted-foreground">Best sellers today</p></CardHeader><CardContent className="space-y-4">{products.slice(0,5).map(p=><div key={p[0]} className="flex items-center gap-3"><span className="text-2xl">{p[3]}</span><div className="flex-1"><p className="text-sm font-medium">{p[0]}</p><p className="text-xs text-muted-foreground">{p[2]} sold</p></div><b className="text-sm">₱{p[1]}</b></div>)}</CardContent></Card>
      </div>
    </div>
  );
}
