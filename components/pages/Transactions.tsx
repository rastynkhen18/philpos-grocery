"use client";

import { useState } from "react";
import { CalendarDays, CreditCard, Download, Printer, Search } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { PageHeader } from "@/components/pos-header";
import { transactions } from "@/components/pos-data";

export default function Transactions() {
  const [tab,setTab]=useState("All"),[exportOpen,setExportOpen]=useState(false),[printOpen,setPrintOpen]=useState(false);
  const todayDate=new Date();
  const [period,setPeriod]=useState("Today");
  const [calendarOpen,setCalendarOpen]=useState(false);
  const [rangeStart,setRangeStart]=useState(todayDate);
  const [rangeEnd,setRangeEnd]=useState(todayDate);
  const formatRangeDate=(date:Date)=>date.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"});
  const dateField=period==="Today"||period==="Yesterday"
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
      start.setMonth(start.getMonth()-1,1);end.setDate(0);
      setRangeStart(start);setRangeEnd(end);
    }else if(option==="This year"){
      start.setMonth(0,1);setRangeStart(start);setRangeEnd(end);
    }else if(option==="All"){
      const first=new Date(todayDate);first.setFullYear(first.getFullYear()-5);
      setRangeStart(first);setRangeEnd(end);
    }
    setCalendarOpen(false);
  };
  const rows=transactions.filter(r=>tab==="All"||r[5]===(tab==="Pending (3)"?"Pending":tab));
  return (
    <div className="p-5 lg:p-7">
      <PageHeader title="Transactions" subtitle={`${dateField} • 156 sales`} actions={<div className="flex gap-2">
        <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
          <PopoverTrigger className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-sm font-medium whitespace-nowrap transition-all hover:bg-muted">
            <CalendarDays/> {dateField}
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
        <Button variant="outline" onClick={()=>setExportOpen(true)}><Download/> Export CSV</Button><Button onClick={()=>setPrintOpen(true)}><Printer/> Print Reports</Button>
      </div>} />
      <div className="mb-4 flex gap-2">{["All","Paid","Pending (3)","Refunded"].map(t=><Button key={t} size="sm" variant={tab===t?"default":"outline"} onClick={()=>setTab(t)}>{t}</Button>)}</div>
      <Card><CardContent className="pt-5"><div className="mb-4 flex justify-between gap-3"><div className="relative max-w-sm flex-1"><Search className="absolute left-3 top-2.5 text-muted-foreground" size={16}/><Input className="pl-9" placeholder="Search invoice or customer..."/></div><Button variant="outline"><CreditCard/> Payment: All</Button></div><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-xs text-muted-foreground"><tr>{["Invoice","Time","Customer","Items","Payment","Status","Amount",""].map(h=><th key={h} className="pb-3">{h}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={r[0]} className="border-t"><td className="py-3 font-semibold">{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td><td>{r[3]}</td><td>{r[4]}</td><td><Badge variant={r[5]==="Paid"?"success":r[5]==="Refunded"?"destructive":"warning"}>{r[5]}</Badge></td><td className="font-semibold">₱{r[6]}</td><td><Button size="xs" variant="outline">Receipt</Button></td></tr>)}</tbody></table></div></CardContent></Card>
      <Dialog open={exportOpen} onOpenChange={setExportOpen}><DialogHeader><DialogTitle>Export CSV</DialogTitle><DialogDescription>Only filtered transactions will be exported.</DialogDescription></DialogHeader><div className="space-y-3"><Badge>{tab}</Badge><Input defaultValue="transactions_2026-12-23.csv"/><pre className="rounded bg-muted p-3 text-xs">Invoice,Date,Time,Customer,Items,Payment,Status,Amount</pre></div><div className="mt-5 flex justify-end gap-2"><Button variant="outline" onClick={()=>setExportOpen(false)}>Cancel</Button><Button onClick={()=>setExportOpen(false)}><Download/> Download CSV</Button></div></Dialog>
      <Dialog open={printOpen} onOpenChange={setPrintOpen}><DialogHeader><DialogTitle>Print Report</DialogTitle><DialogDescription>Based on current filters</DialogDescription></DialogHeader><div className="grid grid-cols-2 gap-4">{["Printer","Paper size","Orientation","Copies"].map(l=><label key={l} className="text-sm">{l}<Input defaultValue={l==="Printer"?"Office Printer":l==="Paper size"?"A4":l==="Orientation"?"Portrait":"1"}/></label>)}</div><div className="mt-5 flex justify-end"><Button onClick={()=>window.print()}><Printer/> Print</Button></div></Dialog>
    </div>
  );
}
