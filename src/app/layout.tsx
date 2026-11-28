import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import WhatsAppFloat from "@/components/layout/WhatsAppFloat";
import { BUSINESS } from "@/data/business";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const SITE_DESCRIPTION =
  "Boutique de trenzas africanas, extensiones y pelucas en Playa del Carmen. Venta de Kanekalon, Curly y accesorios al mayoreo y menudeo con envíos a todo México.";

export const metadata: Metadata = {
  metadataBase: new URL(BUSINESS.url),
  title: {
    default: "Trenzas Fashion | Trenzas africanas, extensiones y pelucas en Playa del Carmen",
    template: "%s | Trenzas Fashion",
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "trenzas africanas Playa del Carmen",
    "extensiones de cabello",
    "pelucas afro",
    "kanekalon mayoreo",
    "extensiones curly",
    "box braids",
    "venta de extensiones envíos a todo México",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_MX",
    url: BUSINESS.url,
    siteName: "Trenzas Fashion",
    title: "Trenzas Fashion | Trenzas africanas, extensiones y pelucas en Playa del Carmen",
    description: SITE_DESCRIPTION,
    images: [{ url: BUSINESS.logo, width: 512, height: 512, alt: "Trenzas Fashion" }],
  },
};


// Datos estructurados para Google (perfil del negocio local)
const businessJsonLd = {
  "@context": "https://schema.org",
  "@type": "HairSalon",
  name: BUSINESS.name,
  url: BUSINESS.url,
  description: SITE_DESCRIPTION,
  priceRange: "$$",
  areaServed: "MX",
  logo: `${BUSINESS.url}${BUSINESS.logo}`,
  image: `${BUSINESS.url}${BUSINESS.logo}`,
  telephone: BUSINESS.phoneTel,
  email: BUSINESS.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: `${BUSINESS.address.street}, ${BUSINESS.address.neighborhood}`,
    addressLocality: BUSINESS.address.city,
    addressRegion: BUSINESS.address.region,
    postalCode: BUSINESS.address.postalCode,
    addressCountry: BUSINESS.address.country,
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "09:00",
      closes: "18:00",
    },
  ],
  hasMap: BUSINESS.maps.directionsUrl,
  sameAs: Object.values(BUSINESS.socials),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-white text-black">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(businessJsonLd).replace(/</g, "\\u003c") }}
        />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <WhatsAppFloat />
      </body>
    </html>
  );
}
