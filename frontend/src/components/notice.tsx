interface NoticeProps {
  children: React.ReactNode;
  kind?: "error" | "success";
}

export function Notice({ children, kind = "error" }: NoticeProps) {
  return (
    <p role="status" className={`rounded-xl border px-4 py-3 text-sm ${kind === "error" ? "border-rose-200 bg-rose-50 text-rose-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>
      {children}
    </p>
  );
}
