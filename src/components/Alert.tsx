import type { ReactNode } from "react";

type Props = {
  variant: "success" | "error";
  title: string;
  children?: ReactNode;
  action?: ReactNode;
};

const styles = {
  success: "border-leaf/30 bg-leaf-soft text-leaf",
  error: "border-danger/30 bg-danger-soft text-danger",
} as const;

export function Alert({ variant, title, children, action }: Props) {
  return (
    <div role={variant === "error" ? "alert" : "status"} className={`rounded-xl border px-4 py-3 ${styles[variant]}`}>
      <p className="font-semibold">{title}</p>
      {children && <p className="mt-1 text-sm opacity-90">{children}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
