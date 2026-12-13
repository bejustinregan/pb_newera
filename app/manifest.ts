import type { MetadataRoute } from "next";

// Membuat web ini bisa dipasang di HP seperti aplikasi
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "PB New Era",
    short_name: "PB New Era",
    description: "Jadwal main dan history sesi badminton",
    lang: "id",
    start_url: "/",
    display: "standalone",
    background_color: "#0d0d0d",
    theme_color: "#0d0d0d",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      // Android memotong ikon ini jadi bulat, jadi logonya lebih kecil
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
