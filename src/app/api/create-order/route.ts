import { NextResponse } from "next/server";
import { z } from "zod";
import { wooFetch, type WooErrorResponse, type WooOrder } from "@/lib/woocommerce";

// ── Validación de lo que manda el checkout ─────────────────────────────────
// Solo se acepta el id y la cantidad de cada producto. El precio lo pone
// WooCommerce, así nadie puede mandar precios alterados desde el navegador.
const orderSchema = z.object({
  items: z
    .array(
      z.object({
        product: z.object({ id: z.number().int().positive() }),
        quantity: z.number().int().min(1).max(99),
      }),
    )
    .min(1, "El carrito está vacío")
    .max(50, "Demasiados productos en el pedido"),
  customer: z.object({
    name: z.string().trim().min(3).max(100),
    address: z.string().trim().min(10).max(300),
    phone: z
      .string()
      .trim()
      .min(8)
      .max(20)
      .regex(/^[\d\s+\-()]+$/, "Teléfono inválido"),
    notes: z.string().trim().max(500).optional().default(""),
  }),
});

type OrderResponse =
  | { success: true; orderId: number }
  | { success: false; error: string };

export async function POST(request: Request): Promise<NextResponse<OrderResponse>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: "JSON inválido" }, { status: 400 });
  }

  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Datos del pedido inválidos";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }

  const { items, customer } = parsed.data;

  const orderData = {
    payment_method: "cod", // Pago contra entrega / manual (WhatsApp)
    payment_method_title: "Cotización por WhatsApp",
    set_paid: false,
    billing: {
      first_name: customer.name,
      phone: customer.phone,
      address_1: customer.address,
    },
    shipping: {
      first_name: customer.name,
      address_1: customer.address,
    },
    customer_note: customer.notes,
    line_items: items.map((item) => ({
      product_id: item.product.id,
      quantity: item.quantity,
    })),
  };

  try {
    const res = await wooFetch("/orders", {
      method: "POST",
      body: JSON.stringify(orderData),
    });

    if (!res.ok) {
      const errorData: WooErrorResponse = await res.json();
      throw new Error(errorData.message ?? "Error al crear la orden en WooCommerce");
    }

    const order: WooOrder = await res.json();
    return NextResponse.json({ success: true, orderId: order.id });
  } catch (error: unknown) {
    console.error("Error creating WooCommerce order:", error);
    const message = error instanceof Error ? error.message : "Error desconocido";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
