"use client";

import { useState } from "react";
import { CalendarDays, ChevronRight, Plus } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { PageHeader } from "@/components/pos-header";
import { products, transactions } from "@/components/pos-data";

export default function Dashboard({ setPage }: { setPage: (page: "POS" | "Transactions") => void }) {
  const todayDate=new Date();
  const today=todayDate.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"});
  const [period,setPeriod]=useState("Today");
  const [calendarOpen,setCalendarOpen]=useState(false);
  const [rangeStart,setRangeStart]=useState(todayDate);
  const [rangeEnd,setRangeEnd]=useState(todayDate);
  const formatRangeDate=(date:Date)=>date.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"});
  const dateRange=period==="Today"||period==="Yesterday"
    ? formatRangeDate(rangeStart)
    : `${formatRangeDate(rangeStart)} - ${formatRangeDate(rangeEnd)}`;
  const selectPeriod=(option:string)=>{
    setPeriod(option);
    const start=new Date(todayDate);
    const end=new Date(todayDate);
    if(option==="Today"){
      setRangeStart(start);setRangeEnd(end);
    }else if(option==="Yesterday"){
      start.setDate(start.getDate()-1);end.setDate(end.getDate()-1);
      setRangeStart(start);setRangeEnd(end);
    }else if(option==="This week"){
      const start=new Date(todayDate);
      start.setDate(start.getDate()-((start.getDay()+6)%7));
      const end=new Date(start);
      end.setDate(start.getDate()+6);
      setRangeStart(start);setRangeEnd(end);
    }else if(option==="Last 7 Days"){
      start.setDate(start.getDate()-6);setRangeStart(start);setRangeEnd(end);
    }else if(option==="Last 28 Days"){
      start.setDate(start.getDate()-27);setRangeStart(start);setRangeEnd(end);
    }else if(option==="This month"){
      start.setDate(1);setRangeStart(start);setRangeEnd(end);
    }else if(option==="Last month"){
      start.setMonth(start.getMonth()-1,1);
      end.setDate(0);
      setRangeStart(start);setRangeEnd(end);
    }else if(option==="This year"){
      start.setMonth(0,1);setRangeStart(start);setRangeEnd(end);
    }else if(option==="All"){
      const first=new Date(todayDate);first.setFullYear(first.getFullYear()-5);
      setRangeStart(first);setRangeEnd(end);
    }
    setCalendarOpen(false);
  };
  const stats = [["Today's Sales","₱48,250","+12.5% vs. yesterday"],["Transactions","156","+8.2% vs. yesterday"],["Pending Payments","₱1,240","3 transactions to follow up"],["Low Stock Items","4","Action: restock needed"]];
  return (
    <div className="p-5 lg:p-7">
      <PageHeader title="Dashboard" subtitle={today} actions={<div className="flex gap-2">
        <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
          <PopoverTrigger className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-sm font-medium whitespace-nowrap transition-all hover:bg-muted">
            <CalendarDays/> {dateRange}
          </PopoverTrigger>
          <PopoverContent align="end" className="w-auto p-0">
            <div className="flex overflow-hidden">
              <div className="w-36 border-r p-2">
                {["Today","Yesterday","This week","Last 7 Days","Last 28 Days","This month","Last month","This year","All"].map(option=>
                  <button key={option} className={`w-full rounded-md px-3 py-2 text-left text-sm hover:bg-accent ${period===option?"bg-accent font-medium":""}`} onClick={()=>selectPeriod(option)}>{option}</button>
                )}
              </div>
              <Calendar
                mode="range"
                selected={{from:rangeStart,to:rangeEnd}}
                onSelect={(range:DateRange|undefined)=>{
                  if(range?.from)setRangeStart(range.from);
                  if(range?.to){setRangeEnd(range.to);setPeriod("Custom");setCalendarOpen(false);}
                }}
                numberOfMonths={1}
              />
            </div>
          </PopoverContent>
        </Popover>
        <Button onClick={()=>setPage("POS")}><Plus/> New Sale</Button>
      </div>} />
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
