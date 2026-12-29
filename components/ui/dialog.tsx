"use client"

import type * as React from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

function Dialog({ open, onOpenChange, children }: { open: boolean; onOpenChange: (open: boolean) => void; children: React.ReactNode }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4" onMouseDown={() => onOpenChange(false)}>
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-auto rounded-xl bg-background p-6 shadow-2xl" onMouseDown={(event) => event.stopPropagation()}>
        {children}
        <button aria-label="Close" onClick={() => onOpenChange(false)} className="absolute right-4 top-4 rounded p-1 text-muted-foreground hover:bg-muted"><X size={16} /></button>
      </div>
    </div>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("mb-5 space-y-1", className)} {...props} />
}

function DialogTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return <h2 className={cn("text-lg font-semibold", className)} {...props} />
}

function DialogDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn("text-sm text-muted-foreground", className)} {...props} />
}

export { Dialog, DialogHeader, DialogTitle, DialogDescription }
