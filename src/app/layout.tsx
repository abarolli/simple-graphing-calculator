import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Oni's Graphing Calculator",
  description: "A graphing calculator by Oni",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
