import { VERSI } from "@/lib/versi";
import { Menu } from "@/components/Menu";
import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bansos Itjen KKP",
  description: "Iuran dan penyaluran dana bantuan sosial pegawai",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        <Menu />
        {children}
        <p className="versi">Versi {VERSI}</p>
      </body>
    </html>
  );
}
