import type { ComponentPropsWithRef } from "react";
import { cn } from "@/lib/utils";

export function Select({
  className,
  ref,
  children,
  ...props
}: ComponentPropsWithRef<"select">) {
  return (
    <select
      ref={ref}
      className={cn("field-input cursor-pointer pr-8", className)}
      {...props}
    >
      {children}
    </select>
  );
}
