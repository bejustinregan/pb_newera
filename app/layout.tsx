import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PB New Era",
  description: "Jadwal main dan history sesi badminton",
  // Tampilan saat dipasang di layar utama iPhone
  appleWebApp: { capable: true, title: "PB New Era" },
};

// Warna bar atas HP ikut bagian atas gambar latar.
// viewportFit cover: menu bawah bisa menghindari garis home iPhone lewat safe-area-inset.
export const viewport: Viewport = { themeColor: "#0d0d0d", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
