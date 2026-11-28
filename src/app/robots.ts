import type { MetadataRoute } from "next";

const SITE_URL = "https://www.trenzasfashion.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // No se bloquean las URLs spam a propósito: Google necesita entrar
        // para ver el 410 y sacarlas del índice.
        disallow: ["/api/", "/checkout"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
