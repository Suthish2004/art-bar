import { ART_BAR_WHATSAPP_NUMBER, SITE_URL } from "./config";

/**
 * WhatsApp Web garbles emoji (characters outside the Basic Multilingual Plane) into "�" when a
 * wa.me link redirects to it, so strip them, plus emoji variation selectors / joiners, before encoding.
 * Ordinary symbols such as ₹ and – are kept; they arrive intact.
 */
function whatsappSafe(message: string) {
  return message.replace(/[\u{10000}-\u{10FFFF}\uFE0E\uFE0F\u200D]/gu, "").replace(/[ \t]+$/gm, "");
}

/** Click-to-chat URL that opens a chat with ART BAR with the message already typed. */
export function whatsappUrl(message: string) {
  return `https://wa.me/${ART_BAR_WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappSafe(message))}`;
}

/**
 * Opens WhatsApp from a click/submit handler. Falls back to same-tab navigation if a popup
 * blocker stops the new tab (window.open with "noopener" always returns null, so we clear opener manually).
 */
export function openWhatsApp(message: string) {
  const url = whatsappUrl(message);
  const win = window.open(url, "_blank");
  if (win) win.opener = null;
  else window.location.href = url;
}

const lines = (...parts: string[]) => parts.join("\n");
const GREETING = "Hi ART BAR,";

/** Prefilled messages for each kind of enquiry on the site. */
export const whatsappMessages = {
  portraitOrder: () => lines(
    GREETING, "",
    "I would like to order a custom hand-drawn portrait from my photo.",
    "Could you please share the available sizes, prices and how I can send my photo?", "",
    `Portraits: ${SITE_URL}/portraits`, "",
    "Thank you."
  ),
  general: () => lines(
    GREETING, "",
    "I would like to know more about ART BAR's portraits and classes.",
    "My question: ", "",
    "Thank you."
  ),
  support: (topic: string) => lines(
    GREETING, "",
    `I have a question about ${topic}.`,
    "My question: ", "",
    "Thank you."
  ),
  course: (course: { title: string; category: string; slug: string }) => lines(
    GREETING, "",
    `I am interested in joining the course "${course.title}" (${course.category}).`,
    "Could you please share the class schedule, fees and how to enrol?", "",
    `Course: ${SITE_URL}/courses/${course.slug}`, "",
    "Thank you."
  ),
  courseNotify: (course: { title: string; slug: string }) => lines(
    GREETING, "",
    `I am interested in the upcoming course "${course.title}".`,
    "Please let me know when it opens for enrolment.", "",
    `Course: ${SITE_URL}/courses/${course.slug}`, "",
    "Thank you."
  )
};
