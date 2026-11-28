const WP_URL = process.env.NEXT_PUBLIC_WORDPRESS_URL;
const WC_KEY = process.env.WC_CONSUMER_KEY;
const WC_SECRET = process.env.WC_CONSUMER_SECRET;

// ── Tipos de la API de WooCommerce (solo los campos que usamos) ────────────
export interface WooImage {
  id: number;
  src: string;
  alt: string;
}

export interface WooCategory {
  id: number;
  name: string;
  slug: string;
}

export interface WooProduct {
  id: number;
  name: string;
  slug: string;
  price: string;
  description: string;
  short_description: string;
  date_modified: string;
  categories: WooCategory[];
  images: WooImage[];
}

export interface WooOrder {
  id: number;
  status: string;
}

export interface WooErrorResponse {
  code?: string;
  message?: string;
}

// ── Cliente base ───────────────────────────────────────────────────────────
// Las llaves van en el header Authorization (Basic Auth sobre HTTPS)
// y no en la URL, para que no queden guardadas en los logs del servidor.
function authHeader(): string {
  if (!WC_KEY || !WC_SECRET) {
    throw new Error("Faltan WC_CONSUMER_KEY o WC_CONSUMER_SECRET en las variables de entorno");
  }
  return `Basic ${Buffer.from(`${WC_KEY}:${WC_SECRET}`).toString("base64")}`;
}

export async function wooFetch(path: string, init: RequestInit = {}): Promise<Response> {
  if (!WP_URL) {
    throw new Error("Falta NEXT_PUBLIC_WORDPRESS_URL en las variables de entorno");
  }

  return fetch(`${WP_URL}/wp-json/wc/v3${path}`, {
    ...init,
    headers: {
      Authorization: authHeader(),
      "Content-Type": "application/json",
      ...init.headers,
    },
  });
}

// ── Productos ──────────────────────────────────────────────────────────────
export async function getProducts(query = ""): Promise<WooProduct[]> {
  try {
    const res = await wooFetch(`/products?${query}`, {
      next: { revalidate: 60 }, // Revalida caché cada 60 segundos
    });
    if (!res.ok) throw new Error(`Error al obtener productos de WooCommerce (${res.status})`);

    const data: WooProduct[] = await res.json();
    return data;
  } catch (error) {
    console.error("WooCommerce API Error:", error);
    return [];
  }
}
