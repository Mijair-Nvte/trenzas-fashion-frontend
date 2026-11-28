import { NextResponse } from "next/server";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Escribe tu nombre").max(100),
  email: z.email("Escribe un correo válido").max(150),
  phone: z.string().trim().max(20).optional().default(""),
  message: z.string().trim().min(5, "Escribe tu mensaje").max(2000),
  // Campo trampa para bots: los humanos no lo ven, así que debe venir vacío
  website: z.string().max(0).optional(),
});

type ContactResponse = { success: true } | { success: false; error: string };

interface WpContactResponse {
  success: boolean;
  mailed?: boolean;
}

export async function POST(request: Request): Promise<NextResponse<ContactResponse>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: "Datos inválidos" }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Datos inválidos";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }

  const wpUrl = process.env.NEXT_PUBLIC_WORDPRESS_URL;
  const secret = process.env.CONTACT_FORM_SECRET;
  if (!wpUrl || !secret) {
    console.error("Faltan NEXT_PUBLIC_WORDPRESS_URL o CONTACT_FORM_SECRET");
    return NextResponse.json({ success: false, error: "Formulario no disponible" }, { status: 500 });
  }

  const { name, email, phone, message } = parsed.data;

  try {
    const res = await fetch(`${wpUrl}/wp-json/trenzas/v1/contacto`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Contact-Secret": secret,
      },
      body: JSON.stringify({ name, email, phone, message }),
      cache: "no-store",
    });

    const data: WpContactResponse = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(`WordPress respondió ${res.status}`);
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error("[contact] Error enviando a WordPress:", error);
    return NextResponse.json(
      { success: false, error: "No se pudo enviar el mensaje. Intenta por WhatsApp." },
      { status: 502 },
    );
  }
}
