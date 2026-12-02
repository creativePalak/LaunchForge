import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import styles from "./textarea.module.css";

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(styles.textarea, className)} {...props} />;
}
