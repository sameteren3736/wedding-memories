import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Anı Kutusu | Düğün Anılarınızı Toplayın",
  description:
    "Düğününüzde konuklarınızın çektiği fotoğraf ve videoları tek bir yerde toplayın. QR kod ile kolay paylaşım, şık galeri ve güvenli depolama.",
  keywords: ["düğün", "anı", "fotoğraf", "video", "QR kod", "galeri"],
  openGraph: {
    title: "Anı Kutusu | Düğün Anılarınızı Toplayın",
    description:
      "Düğününüzde konuklarınızın çektiği fotoğraf ve videoları tek bir yerde toplayın.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-sans min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "#FAF7F2",
              border: "1px solid #D4AF37",
              color: "#1A1A1A",
            },
          }}
        />
      </body>
    </html>
  );
}

