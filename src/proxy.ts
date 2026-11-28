import { NextResponse, type NextRequest } from "next/server";

/**
 * Limpieza de URLs viejas de WordPress/WooCommerce y spam indexado en Google.
 *
 * - 301 (redirección permanente): URLs de la tienda vieja que tienen equivalente
 *   en Next. Así conservan el posicionamiento que tenían.
 * - 410 (eliminado): spam de búsquedas (?s=...) y rutas de WordPress que ya no
 *   existen. Google las saca del índice más rápido que con un 404.
 */

// Parámetros de búsqueda de WordPress usados por el spam japonés
const SPAM_PARAMS: readonly string[] = ["s", "p", "page_id", "add-to-cart"];

// Parámetros de filtros viejos de WooCommerce/YITH: se quitan y se manda a /shop limpio
const OLD_SHOP_PARAMS: readonly string[] = ["yith_wcan", "product_cat", "orderby", "filter_color"];

// Rutas de WordPress que ya no existen en Next -> 410
const GONE_PREFIXES: readonly string[] = [
  "/my-account",
  "/category",
  "/tag",
  "/author",
  "/feed",
  "/comments",
  "/page",
  "/wp-admin",
];

function gone(): NextResponse {
  return new NextResponse("410 - Esta página ya no existe.", {
    status: 410,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

function matchesPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

function permanentRedirect(request: NextRequest, pathname: string): NextResponse {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  return NextResponse.redirect(url, 301);
}

export function proxy(request: NextRequest): NextResponse {
  const { pathname, searchParams } = request.nextUrl;

  // 1. Spam: /?s=5383886708 y similares
  if (SPAM_PARAMS.some((param) => searchParams.has(param))) {
    return gone();
  }

  // 2. Producto viejo: /product/{slug} -> /shop/{slug}
  if (pathname.startsWith("/product/")) {
    const slug = pathname.replace(/^\/product\//, "").replace(/\/$/, "");
    return permanentRedirect(request, slug ? `/shop/${slug}` : "/shop");
  }

  // 3. Categorías y etiquetas viejas de WooCommerce -> /shop
  if (
    matchesPrefix(pathname, "/product-category") ||
    matchesPrefix(pathname, "/product-tag") ||
    matchesPrefix(pathname, "/product")
  ) {
    return permanentRedirect(request, "/shop");
  }

  // 4. Carrito viejo -> /checkout
  if (matchesPrefix(pathname, "/cart")) {
    return permanentRedirect(request, "/checkout");
  }

  // 5. Paginación vieja de la tienda: /shop/page/2 -> /shop
  if (pathname.startsWith("/shop/page/")) {
    return permanentRedirect(request, "/shop");
  }

  // 6. /shop con filtros viejos (?yith_wcan=1&product_cat=...) -> /shop limpio
  if (
    matchesPrefix(pathname, "/shop") &&
    OLD_SHOP_PARAMS.some((param) => searchParams.has(param))
  ) {
    return permanentRedirect(request, pathname.replace(/\/$/, "") || "/shop");
  }

  // 7. Rutas de WordPress que ya no existen
  if (GONE_PREFIXES.some((prefix) => matchesPrefix(pathname, prefix))) {
    return gone();
  }

  return NextResponse.next();
}

export const config = {
  // Excluye API, archivos internos de Next y archivos estáticos (imágenes, etc.)
  matcher: ["/((?!api|_next/static|_next/image|.*\\.[a-zA-Z0-9]+$).*)"],
};
