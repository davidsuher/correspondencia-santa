import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const playfair = localFont({
  src: "./fonts/playfair.woff2",
  variable: "--font-playfair",
  display: "swap",
});

const nunito = localFont({
  src: "./fonts/nunito.woff2",
  variable: "--font-nunito",
  display: "swap",
});

const caveat = localFont({
  src: "./fonts/caveat.woff2",
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "La Correspondencia de Santa | Oficina Postal del Polo Norte",
  description:
    "Escribe tu carta a Santa Claus y recibe una postal navideña directamente desde el Polo Norte.",
  icons: {
    icon: "/sello-polo-norte.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${playfair.variable} ${nunito.variable} ${caveat.variable}`}
    >
      <body className="font-sans antialiased selection:bg-[#6f1119]/18 selection:text-[#530b11]">
        {children}
      </body>
    </html>
  );
}
