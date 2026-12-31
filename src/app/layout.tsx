import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CodexMarket — Scripts & Sistemas MTA:SA",
  description: "Tienda oficial de CodexMarket para MTA:SA y MTAX. Pagos exclusivos por PayPal, Panel de Cliente y Admin.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
