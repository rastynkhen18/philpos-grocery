"use client";

import { useState } from "react";
import { Eye, EyeOff, LayoutDashboard, LogIn, LogOut, Menu, Package, PanelLeftClose, PanelLeftOpen, QrCode, ReceiptText, Settings, ShoppingBasket, ShoppingCart, User, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton } from "@/components/ui/sidebar";
import Dashboard from "@/components/pages/Dashboard";
import POS from "@/components/pages/POS";
import Transactions from "@/components/pages/Transactions";
import Inventory from "@/components/pages/Inventory";
import UsersPage from "@/components/pages/Users";
import SettingsPage from "@/components/pages/Settings";

type Page = "Dashboard" | "POS" | "Transactions" | "Inventory" | "Users" | "Settings";
const navigation = [
  ["Dashboard", LayoutDashboard], ["POS", ShoppingCart], ["Transactions", ReceiptText],
  ["Inventory", Package], ["Users", Users], ["Settings", Settings],
] as const;

export default function POSApp() {
  const [page,setPage]=useState<Page>("Dashboard");
  const [signedIn,setSignedIn]=useState(false);
  const [showPassword,setShowPassword]=useState(false);
  const [collapsed,setCollapsed]=useState(false);
  const [showLogoutDialog,setShowLogoutDialog]=useState(false);

  if (!signedIn) {
    return (
      <div className="grid min-h-screen bg-white lg:grid-cols-2">
        <div className="hidden items-center justify-center bg-black lg:flex">
          <div className="flex size-40 items-center justify-center rounded-[2.5rem] bg-white text-black">
            <ShoppingBasket size={78} strokeWidth={2.2}/>
          </div>
        </div>
        <div className="flex items-center justify-center p-8">
          <form className="w-full max-w-sm space-y-5" onSubmit={(e)=>{e.preventDefault();setPage("Dashboard");setSignedIn(true)}} aria-label="Sign in">
            <div>
              <h1 className="font-heading text-2xl font-bold tracking-tight">Sign in</h1>
              <p className="mt-1 text-sm text-muted-foreground">Enter your account to start your shift.</p>
            </div>
            <label className="block text-sm font-medium">
              Username or email
              <div className="relative mt-1">
                <User className="absolute left-3 top-2.5 text-muted-foreground" size={15}/>
                <Input className="pl-9" placeholder="Enter your username"/>
              </div>
            </label>
            <label className="block text-sm font-medium">
              Password
              <div className="relative mt-1">
                <Input type={showPassword?"text":"password"} placeholder="••••••"/>
                <button type="button" aria-label={showPassword?"Hide password":"Show password"} onClick={()=>setShowPassword(v=>!v)} className="absolute right-3 top-2.5 text-muted-foreground">
                  {showPassword?<EyeOff size={16}/>:<Eye size={16}/>}
                </button>
              </div>
            </label>
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" className="size-4 accent-black"/> Remember me</label>
              <button type="button" className="font-medium hover:underline">Forgot password?</button>
            </div>
            <Button type="submit" className="h-10 w-full"><LogIn/> Sign In</Button>
            <div className="flex items-center gap-3 text-xs text-muted-foreground"><div className="h-px flex-1 bg-border"/>OR<div className="h-px flex-1 bg-border"/></div>
            <Button type="button" variant="outline" className="h-10 w-full"><QrCode/> Sign in with PIN</Button>
            <p className="text-center text-xs text-muted-foreground">No account? Ask your store manager.</p>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#f7f7f7]">
      <Sidebar collapsed={collapsed} className="fixed inset-y-0 left-0 z-30 hidden md:flex">
        <SidebarHeader collapsed={collapsed} className={collapsed?"justify-center px-2":"justify-start"}>
          {collapsed ? (
            <button aria-label="Expand sidebar" title="Expand sidebar" onClick={()=>setCollapsed(false)} className="flex size-9 items-center justify-center rounded-lg bg-sidebar-primary text-xs text-sidebar-primary-foreground hover:opacity-90">
              <PanelLeftOpen size={16}/>
            </button>
          ) : (
            <>
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-xs text-sidebar-primary-foreground">SM</span>
              <strong className="ml-2 truncate">Seoul Mart POS</strong>
              <button aria-label="Collapse sidebar" title="Collapse sidebar" onClick={()=>setCollapsed(true)} className="ml-auto rounded-md p-1.5 text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
                <PanelLeftClose size={16}/>
              </button>
            </>
          )}
        </SidebarHeader>
        <SidebarContent><SidebarMenu>{navigation.map(([label,Icon])=><SidebarMenuButton key={label} active={page===label} collapsed={collapsed} onClick={()=>setPage(label)} title={collapsed?label:undefined}><Icon size={16}/>{!collapsed&&label}</SidebarMenuButton>)}</SidebarMenu></SidebarContent>
        <SidebarFooter className={collapsed?"px-2":"px-4"}>
          <div className={collapsed?"flex justify-center":"flex items-center gap-2"}>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-xs font-semibold" title={collapsed?"Jessa Ramos • Cashier • Shift 2":undefined}>JR</span>
            {!collapsed&&<div className="min-w-0"><p className="truncate text-sm font-medium">Jessa Ramos</p><p className="truncate text-xs text-muted-foreground">Cashier • Shift 2</p></div>}
          </div>
          <button onClick={()=>setShowLogoutDialog(true)} title={collapsed?"Log out":undefined} aria-label="Log out" className={collapsed?"mt-3 flex w-full justify-center rounded-lg p-2 text-muted-foreground hover:bg-sidebar-accent":"mt-3 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-sidebar-accent"}><LogOut size={16}/>{!collapsed&&"Log out"}</button>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className={collapsed?"md:ml-16":"md:ml-48"}>
        <header className="flex h-14 items-center justify-between border-b bg-white px-4 md:hidden"><div className="flex items-center gap-2"><Menu size={18}/><strong>Seoul Mart POS</strong></div><select value={page} onChange={e=>setPage(e.target.value as Page)} className="rounded border p-2">{navigation.map(([label])=><option key={label}>{label}</option>)}</select></header>
        {page==="Dashboard"&&<Dashboard setPage={setPage}/>}
        {page==="POS"&&<POS/>}
        {page==="Transactions"&&<Transactions/>}
        {page==="Inventory"&&<Inventory/>}
        {page==="Users"&&<UsersPage/>}
        {page==="Settings"&&<SettingsPage/>}
        <button onClick={()=>setShowLogoutDialog(true)} className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full border bg-white px-3 py-2 text-xs shadow md:hidden"><LogOut size={14}/>Sign out</button>
      </SidebarInset>
      <Dialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <DialogHeader>
          <DialogTitle>Confirm log out</DialogTitle>
          <DialogDescription>Are you sure you want to log out of Seoul Mart POS?</DialogDescription>
        </DialogHeader>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={()=>setShowLogoutDialog(false)}>Cancel</Button>
          <Button type="button" onClick={()=>{setShowLogoutDialog(false);setSignedIn(false)}}>Log out</Button>
        </div>
      </Dialog>
    </div>
  );
}
