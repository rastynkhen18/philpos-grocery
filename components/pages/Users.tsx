"use client";

import { Check, UserPlus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/pos-header";

const users=[["JR","Jessa Ramos","jessa@seoulmart.example","Cashier","Shift 2","Online now","Active"],["MC","Mika Cruz","mika@seoulmart.example","Cashier","Shift 1","Today, 2:00 PM","Active"],["LS","Lee Soo-jin","soojin@seoulmart.example","Owner","—","Today, 11:20 AM","Active"],["CG","Carlo Garcia","carlo@seoulmart.example","Manager","Shift 1","Today, 1:45 PM","Active"],["PV","Paolo Villanueva","paolo@seoulmart.example","Stock Clerk","Shift 2","Online now","Active"],["BT","Bea Torres","bea@seoulmart.example","Cashier","Shift 2","Dec 12, 6:03 PM","Inactive"]];

export default function Users() {
  return (
    <div className="p-5 lg:p-7">
      <PageHeader title="Users" subtitle="6 staff accounts • 2 online now" actions={<Button><UserPlus/> Add User</Button>} />
      <Card><CardContent className="pt-5"><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-xs text-muted-foreground"><tr>{["Name","Role","Shift","Last Active","Status",""].map(h=><th key={h} className="pb-3">{h}</th>)}</tr></thead><tbody>{users.map(u=><tr key={u[0]} className="border-t"><td className="py-3"><div className="flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-full bg-muted text-xs font-semibold">{u[0]}</span><div><p className="font-medium">{u[1]}</p><p className="text-xs text-muted-foreground">{u[2]}</p></div></div></td><td>{u[3]}</td><td>{u[4]}</td><td>{u[5]}</td><td><Badge variant={u[6]==="Active"?"success":"secondary"}>{u[6]}</Badge></td><td><Button size="xs" variant="outline">Edit</Button></td></tr>)}</tbody></table></div></CardContent></Card>
      <Card className="mt-5"><CardHeader><CardTitle>Role Permissions</CardTitle></CardHeader><CardContent><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr>{["Permission","Owner","Manager","Cashier","Stock Clerk"].map(h=><th key={h} className="pb-3 text-left font-medium text-muted-foreground">{h}</th>)}</tr></thead><tbody>{["Process sales","Refund transactions","Edit inventory","View reports","Manage users"].map((r,i)=><tr key={r} className="border-t"><td className="py-3">{r}</td>{[true,true,i<3,i===2,i===4].map((v,j)=><td key={j}>{v?<Check size={15} className="text-emerald-600"/>:<X size={15} className="text-muted-foreground"/>}</td>)}</tr>)}</tbody></table></div></CardContent></Card>
    </div>
  );
}
