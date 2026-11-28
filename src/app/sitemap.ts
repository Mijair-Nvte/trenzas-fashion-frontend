import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/woocommerce";

const SITE_URL = "https://www.trenzasfashion.com";

interface WooProductForSitemap {
  slug: string;
  date_modified: string;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products: WooProductForSitemap[] = await getProducts("per_page=100&status=publish");

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/shop`, changeFrequency: "weekly", priority: 0.9 },
  ];

  const productRoutes: MetadataRoute.Sitemap = products.map((product): MetadataRoute.Sitemap[number] => ({
    url: `${SITE_URL}/shop/${product.slug}`,
    lastModified: product.date_modified ? new Date(product.date_modified) : undefined,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...productRoutes];
}
