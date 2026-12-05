import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Eighty8 LifeOS",
  description: "Own your time. Protect your focus. Build your future."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
