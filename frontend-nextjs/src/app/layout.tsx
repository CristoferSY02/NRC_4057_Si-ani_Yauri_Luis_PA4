import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";

export const metadata: Metadata = {
  title: "PA4 Tienda & Pedidos - Next.js",
  description: "Catálogo, carrito y pedidos conectados a Node.js + MongoDB",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="bg-slate-950 text-slate-100 antialiased">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
