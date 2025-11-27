import "@/app/globals.css";
import { Inter } from "next/font/google";
import type { Metadata } from "next";
import clsx from "clsx";

const inter = Inter({
  subsets: ["latin"],
  display: "swap"
});

export const metadata: Metadata = {
  title: "Flowspace | Kanban Board",
  description:
    "Organize work visually with a modern kanban board that adapts to your flow."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className={clsx(inter.className, "min-h-full bg-background")}>
        {children}
      </body>
    </html>
  );
}
