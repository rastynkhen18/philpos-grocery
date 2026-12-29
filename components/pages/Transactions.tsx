"use client";

import { useRef, useState } from "react";
import { CalendarDays, CreditCard, Download, Printer, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader } from "@/components/pos-header";
import { transactions } from "@/components/pos-data";

export default function Transactions() {
  const [tab,setTab]=useState("All"),[exportOpen,setExportOpen]=useState(false),[printOpen,setPrintOpen]=useState(false);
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
  const rows=transactions.filter(r=>tab==="All"||r[5]===(tab==="Pending (3)"?"Pending":tab));
  return (
    <div className="p-5 lg:p-7">
      <PageHeader title="Transactions" subtitle={`${period==="All"?"All dates":dateField} • 156 sales`} actions={<div className="flex gap-2"><div className="relative"><Button variant="outline" onClick={()=>setCalendarOpen(!calendarOpen)}><CalendarDays/> {period}</Button>{calendarOpen&&<div className="absolute right-0 z-50 mt-2 w-48 rounded-lg border bg-popover p-2 text-popover-foreground shadow-lg"><p className="px-2 py-1 text-xs font-medium text-muted-foreground">Sales period</p>{["All","Today","This week","This month","This year","Last year"].map(option=><button key={option} className={`w-full rounded-md px-2 py-2 text-left text-sm hover:bg-accent ${period===option?"bg-accent font-medium":""}`} onClick={()=>{selectPeriod(option);setCalendarOpen(false)}}>{option}</button>)}<div className="mt-2 border-t pt-2"><label className="block px-2 pb-1 text-xs font-medium text-muted-foreground">Choose date</label><div className="relative mx-2">{period==="All"?<input type="date" aria-label="Choose date" className="w-full rounded-md border bg-background px-2 py-1.5 text-sm" value={selectedDate} onChange={e=>{setSelectedDate(e.target.value);if(e.target.value){const customDate=new Date(`${e.target.value}T00:00:00`).toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"});setPeriod(customDate);setDateField(customDate);setCalendarOpen(false)}}} />:<><input readOnly value={dateField} onClick={()=>dateInputRef.current?.showPicker()} className="w-full cursor-pointer rounded-md border bg-background px-2 py-1.5 text-sm" /><input ref={dateInputRef} type="date" aria-label="Choose date" className="absolute inset-0 cursor-pointer opacity-0" value={selectedDate} onClick={e=>e.currentTarget.showPicker()} onChange={e=>{setSelectedDate(e.target.value);if(e.target.value){const customDate=new Date(`${e.target.value}T00:00:00`).toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"});setPeriod(customDate);setDateField(customDate);setCalendarOpen(false)}}} /></>}</div></div></div>}</div><Button variant="outline" onClick={()=>setExportOpen(true)}><Download/> Export CSV</Button><Button onClick={()=>setPrintOpen(true)}><Printer/> Print Reports</Button></div>} />
      <div className="mb-4 flex gap-2">{["All","Paid","Pending (3)","Refunded"].map(t=><Button key={t} size="sm" variant={tab===t?"default":"outline"} onClick={()=>setTab(t)}>{t}</Button>)}</div>
      <Card><CardContent className="pt-5"><div className="mb-4 flex justify-between gap-3"><div className="relative max-w-sm flex-1"><Search className="absolute left-3 top-2.5 text-muted-foreground" size={16}/><Input className="pl-9" placeholder="Search invoice or customer..."/></div><Button variant="outline"><CreditCard/> Payment: All</Button></div><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-xs text-muted-foreground"><tr>{["Invoice","Time","Customer","Items","Payment","Status","Amount",""].map(h=><th key={h} className="pb-3">{h}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={r[0]} className="border-t"><td className="py-3 font-semibold">{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td><td>{r[3]}</td><td>{r[4]}</td><td><Badge variant={r[5]==="Paid"?"success":r[5]==="Refunded"?"destructive":"warning"}>{r[5]}</Badge></td><td className="font-semibold">₱{r[6]}</td><td><Button size="xs" variant="outline">Receipt</Button></td></tr>)}</tbody></table></div></CardContent></Card>
      <Dialog open={exportOpen} onOpenChange={setExportOpen}><DialogHeader><DialogTitle>Export CSV</DialogTitle><DialogDescription>Only filtered transactions will be exported.</DialogDescription></DialogHeader><div className="space-y-3"><Badge>{tab}</Badge><Input defaultValue="transactions_2026-12-23.csv"/><pre className="rounded bg-muted p-3 text-xs">Invoice,Date,Time,Customer,Items,Payment,Status,Amount</pre></div><div className="mt-5 flex justify-end gap-2"><Button variant="outline" onClick={()=>setExportOpen(false)}>Cancel</Button><Button onClick={()=>setExportOpen(false)}><Download/> Download CSV</Button></div></Dialog>
      <Dialog open={printOpen} onOpenChange={setPrintOpen}><DialogHeader><DialogTitle>Print Report</DialogTitle><DialogDescription>Based on current filters</DialogDescription></DialogHeader><div className="grid grid-cols-2 gap-4">{["Printer","Paper size","Orientation","Copies"].map(l=><label key={l} className="text-sm">{l}<Input defaultValue={l==="Printer"?"Office Printer":l==="Paper size"?"A4":l==="Orientation"?"Portrait":"1"}/></label>)}</div><div className="mt-5 flex justify-end"><Button onClick={()=>window.print()}><Printer/> Print</Button></div></Dialog>
    </div>
  );
}
