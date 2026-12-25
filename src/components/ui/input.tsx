import type { ComponentPropsWithRef } from "react";
import { cn } from "@/lib/utils";

export function Input({
  className,
  type = "text",
  ref,
  ...props
}: ComponentPropsWithRef<"input">) {
  return (
    <input
      ref={ref}
      type={type}
      className={cn("field-input", className)}
      {...props}
    />
  );
}
