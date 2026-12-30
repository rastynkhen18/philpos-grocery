"use client";

import { useEffect, useState } from "react";
import { CalendarDays, ChevronRight, Plus } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { PageHeader } from "@/components/pos-header";

type Transaction = {
  id: number;
  invoice: string;
  time: string;
  customer: string;
  customer_name: string | null;
  items: number;
  payment: string;
  status: string;
  amount: string;
};

type Product = {
  id: number;
  name: string;
  price: number;
  stock: number;
  emoji: string;
  category: string;
};

type DashboardData = {
  transactions: Transaction[];
  products: Product[];
  saleItems: Array<{ product_name: string; sold: number; revenue: number }>;
  paymentMethods: Array<{ payment: string; count: number; total: number }>;
  lowStockCount: number;
};

export default function Dashboard({ setPage }: { setPage: (page: "POS" | "Transactions") => void }) {
  const todayDate=new Date();
  const today=todayDate.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"});
  const [period,setPeriod]=useState("Today");
  const [calendarOpen,setCalendarOpen]=useState(false);
  const [rangeStart,setRangeStart]=useState(todayDate);
  const [rangeEnd,setRangeEnd]=useState(todayDate);
  const [data,setData]=useState<DashboardData>({ transactions: [], products: [], saleItems: [], paymentMethods: [], lowStockCount: 0 });
  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      const response = await fetch("/api/dashboard", { cache: "no-store" });
      const result = await response.json();
      if (active && response.ok) setData(result);
    }
    loadDashboard();
    const interval = window.setInterval(loadDashboard, 3000);
    window.addEventListener("focus", loadDashboard);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", loadDashboard);
    };
  }, []);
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
  const totalSales = data.transactions.reduce((sum, transaction) => {
    const amount = Number.parseFloat(String(transaction.amount));
    return sum + (Number.isFinite(amount) ? amount : 0);
  }, 0);
  const pending = data.transactions.filter((transaction) => transaction.status === "Pending");
  const pendingTotal = pending.reduce((sum, transaction) => {
    const amount = Number.parseFloat(String(transaction.amount));
    return sum + (Number.isFinite(amount) ? amount : 0);
  }, 0);
  const stats = [["Today's Sales",`₱${totalSales.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,"Live database total"],["Transactions",String(data.transactions.length),"Live database count"],["Pending Payments",`₱${pendingTotal.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,`${pending.length} transactions to follow up`],["Low Stock Items",String(data.lowStockCount),"Action: restock needed"]];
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
        <Card><CardHeader><CardTitle>Payment Methods</CardTitle><p className="text-xs text-muted-foreground">Share of all sales</p></CardHeader><CardContent className="space-y-4">{data.paymentMethods.map((method)=><div key={method.payment}><div className="flex justify-between text-sm"><b>{method.payment}</b><span>{method.count} <b className="ml-3">₱{Number(method.total).toLocaleString()}</b></span></div><div className="mt-1 h-2 rounded bg-muted"><div className="h-full rounded bg-black" style={{width:`${totalSales ? Number(method.total)/totalSales*100 : 0}%`}}/></div></div>)}</CardContent></Card>
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[2fr_1fr]">
        <Card><CardHeader className="flex-row items-center justify-between"><CardTitle>Recent Transactions</CardTitle><Button variant="ghost" size="sm" onClick={()=>setPage("Transactions")}>View all <ChevronRight/></Button></CardHeader><CardContent><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-xs text-muted-foreground"><tr>{["Invoice","Time","Customer","Items","Payment","Status","Amount"].map(h=><th key={h} className="pb-3">{h}</th>)}</tr></thead><tbody>{data.transactions.slice(0,6).map(transaction=><tr key={transaction.id} className="border-t"><td className="py-3 font-semibold">{transaction.invoice}</td><td>{transaction.time}</td><td>{transaction.customer_name || transaction.customer}</td><td>{transaction.items}</td><td>{transaction.payment}</td><td><Badge variant={transaction.status==="Paid"?"success":transaction.status==="Refunded"?"destructive":"warning"}>{transaction.status}</Badge></td><td className="font-semibold">₱{transaction.amount}</td></tr>)}</tbody></table></div></CardContent></Card>
        <Card><CardHeader><CardTitle>Top Products</CardTitle><p className="text-xs text-muted-foreground">Live best sellers</p></CardHeader><CardContent className="space-y-4">{data.saleItems.map(item=><div key={item.product_name} className="flex items-center gap-3"><div className="flex-1"><p className="text-sm font-medium">{item.product_name}</p><p className="text-xs text-muted-foreground">{item.sold} sold</p></div><b className="text-sm">₱{Number(item.revenue).toLocaleString()}</b></div>)}</CardContent></Card>
      </div>
    </div>
  );
}
