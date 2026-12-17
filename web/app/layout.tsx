import type { Metadata } from "next";
import "./globals.css";
import "./dashboard.css";
export const metadata: Metadata = { title: "ParkAI | Owner console", description: "Local parking demo and owner operations" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
