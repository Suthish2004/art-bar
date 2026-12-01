/**
 * ART BAR's WhatsApp number in international format, without +, spaces or punctuation.
 * Set NEXT_PUBLIC_ART_BAR_WHATSAPP_NUMBER when deploying; it is public because it is
 * the business contact number embedded in the click-to-chat URL.
 * `||` (not `??`) so an empty value in .env falls back instead of producing a recipient-less link.
 */
export const ART_BAR_WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_ART_BAR_WHATSAPP_NUMBER || "919790089542").replace(/\D/g, "");

/** Public site origin, used to include page links in WhatsApp messages. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
