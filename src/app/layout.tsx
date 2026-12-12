import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: "GrocerySage — shop smarter, eat well",
  description: "Keep store memberships, shopping lists, deals, meal plans, and recipes together.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f7faf7] text-slate-900 antialiased">
        <SiteHeader />
        <main className="mx-auto min-h-[calc(100vh-73px)] max-w-6xl px-5 py-12 sm:py-16">{children}</main>
      </body>
    </html>
  );
}
