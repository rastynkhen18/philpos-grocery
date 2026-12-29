"use client"

import type * as React from "react"
import { cn } from "@/lib/utils"

function Switch({ checked, onCheckedChange, className, ...props }: Omit<React.ComponentProps<"button">, "onChange"> & { checked: boolean; onCheckedChange: (checked: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onCheckedChange(!checked)} className={cn("relative h-5 w-9 shrink-0 rounded-full bg-input transition-colors data-[checked=true]:bg-primary", className)} data-checked={checked} {...props}>
      <span className="absolute left-0.5 top-0.5 size-4 rounded-full bg-background shadow-sm transition-transform data-[checked=true]:translate-x-4" data-checked={checked} />
    </button>
  )
}

export { Switch }
