// ── Datos del negocio ──────────────────────────────────────────────────────
// Fuente única: si cambia la dirección, horario, teléfono o redes,
// se cambia solo aquí y se actualiza en todo el sitio.

const MAPS_CID = "6880266661378135460";

const ADDRESS_TEXT = "Gruta 106, Galaxia del Carmen II, C.P. 77723, Playa del Carmen, Q.R.";

export const BUSINESS = {
  name: "Trenzas Fashion & Braids Playa del Carmen",
  shortName: "Trenzas Fashion",
  url: "https://www.trenzasfashion.com",
  logo: "/logo/trenzas-fashion-logo.jpg",

  address: {
    street: "Gruta 106",
    neighborhood: "Galaxia del Carmen II",
    postalCode: "77723",
    city: "Playa del Carmen",
    region: "Quintana Roo",
    country: "MX",
    text: ADDRESS_TEXT,
  },

  phoneDisplay: "984 207 2150",
  phoneTel: "+529842072150",
  whatsappNumber: "5219842072150",
  whatsappDisplay: "984 207 2150",
  email: "trenzasfachion@gmail.com",

  hours: {
    text: "Lunes a Sábado: 9:00 am – 7:00 pm",
    short: "Lun–Sáb: 9am – 7pm",
    closed: "Domingo: cerrado",
  },

  // Perfil de Google Maps del negocio (CID del perfil)
  maps: {
    embedUrl: `https://www.google.com/maps?cid=${MAPS_CID}&output=embed`,
    directionsUrl: `https://www.google.com/maps?cid=${MAPS_CID}`,
  },

  socials: {
    facebook: "https://www.facebook.com/Trenzasfashion.lei",
    instagram: "https://www.instagram.com/trenzasfashion.le",
    tiktok: "https://www.tiktok.com/@ilovekiss2020",
    pinterest: "https://pin.it/1yFAN96S6",
  },
} as const;

export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${BUSINESS.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
