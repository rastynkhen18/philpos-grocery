"use client";

import { useEffect, useState } from "react";
import { Check, UserPlus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/pos-header";

type User = {
  id: number;
  initials: string;
  name: string;
  email: string;
  role: string;
  shift: string;
  last_active: string;
  status: string;
};

export default function Users() {
  const [users,setUsers]=useState<User[]>([]);
  useEffect(() => {
    let active=true;
    async function loadUsers() {
      const response=await fetch("/api/users",{cache:"no-store"});
      if (response.ok) {
        const data=await response.json();
        if (active) setUsers(data);
      }
    }
    loadUsers();
    const interval=window.setInterval(loadUsers,3000);
    window.addEventListener("focus",loadUsers);
    return()=>{active=false;window.clearInterval(interval);window.removeEventListener("focus",loadUsers);};
  }, []);
  const onlineUsers=users.filter(user=>user.last_active==="Online now").length;
  return (
    <div className="p-5 lg:p-7">
      <PageHeader title="Users" subtitle={`${users.length} staff accounts • ${onlineUsers} online now`} actions={<Button><UserPlus/> Add User</Button>} />
      <Card><CardContent className="pt-5"><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-xs text-muted-foreground"><tr>{["Name","Role","Shift","Last Active","Status",""].map(h=><th key={h} className="pb-3">{h}</th>)}</tr></thead><tbody>{users.map(user=><tr key={user.id} className="border-t"><td className="py-3"><div className="flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-full bg-muted text-xs font-semibold">{user.initials}</span><div><p className="font-medium">{user.name}</p><p className="text-xs text-muted-foreground">{user.email}</p></div></div></td><td>{user.role}</td><td>{user.shift}</td><td>{user.last_active}</td><td><Badge variant={user.status==="Active"?"success":"secondary"}>{user.status}</Badge></td><td><Button size="xs" variant="outline">Edit</Button></td></tr>)}</tbody></table></div></CardContent></Card>
      <Card className="mt-5"><CardHeader><CardTitle>Role Permissions</CardTitle></CardHeader><CardContent><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr>{["Permission","Owner","Manager","Cashier","Stock Clerk"].map(h=><th key={h} className="pb-3 text-left font-medium text-muted-foreground">{h}</th>)}</tr></thead><tbody>{["Process sales","Refund transactions","Edit inventory","View reports","Manage users"].map((r,i)=><tr key={r} className="border-t"><td className="py-3">{r}</td>{[true,true,i<3,i===2,i===4].map((v,j)=><td key={j}>{v?<Check size={15} className="text-emerald-600"/>:<X size={15} className="text-muted-foreground"/>}</td>)}</tr>)}</tbody></table></div></CardContent></Card>
    </div>
  );
}
