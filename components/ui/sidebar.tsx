"use client";

import type * as React from "react";
import { cn } from "@/lib/utils";

function Sidebar({ className, collapsed = false, ...props }: React.ComponentProps<"aside"> & { collapsed?: boolean }) {
  return <aside data-slot="sidebar" data-collapsed={collapsed} className={cn("flex h-screen w-48 flex-col border-r bg-sidebar text-sidebar-foreground transition-[width] duration-200 data-[collapsed=true]:w-16", className)} {...props} />;
}
function SidebarHeader({ className, collapsed = false, ...props }: React.ComponentProps<"div"> & { collapsed?: boolean }) {
  return <div data-slot="sidebar-header" data-collapsed={collapsed} className={cn("flex h-16 items-center px-4", className)} {...props} />;
}
function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-content" className={cn("flex-1 space-y-1 p-3", className)} {...props} />;
}
function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-footer" className={cn("border-t p-4", className)} {...props} />;
}
function SidebarMenu({ className, ...props }: React.ComponentProps<"nav">) {
  return <nav data-slot="sidebar-menu" className={cn("space-y-1", className)} {...props} />;
}
function SidebarMenuButton({ active, collapsed = false, className, ...props }: React.ComponentProps<"button"> & { active?: boolean; collapsed?: boolean }) {
  return <button data-slot="sidebar-menu-button" data-active={active} data-collapsed={collapsed} className={cn("flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[active=true]:bg-primary data-[active=true]:font-semibold data-[active=true]:text-primary-foreground data-[collapsed=true]:justify-center data-[collapsed=true]:px-2", className)} {...props} />;
}
function SidebarInset({ className, ...props }: React.ComponentProps<"main">) {
  return <main data-slot="sidebar-inset" className={cn("min-w-0 flex-1", className)} {...props} />;
}

export { Sidebar, SidebarHeader, SidebarContent, SidebarFooter, SidebarMenu, SidebarMenuButton, SidebarInset };
