import type { ComponentPropsWithRef } from "react";
import { cn } from "@/lib/utils";

export function Textarea({
  className,
  rows = 4,
  ref,
  ...props
}: ComponentPropsWithRef<"textarea">) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={cn("field-input h-auto min-h-24 py-2.5", className)}
      {...props}
    />
  );
}
