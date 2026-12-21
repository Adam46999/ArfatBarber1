export const WEBAPPIX_NAME = "WebAppix";
export const WEBAPPIX_PHONE = "972543075619";
export const WEBAPPIX_ROUTE = "/website-request";

export function whatsappUrl(message) {
  return `https://wa.me/${WEBAPPIX_PHONE}?text=${encodeURIComponent(message)}`;
}

export function getInquiryLanguage(value) {
  const language = String(value || "").split("-")[0];
  return ["ar", "he", "en"].includes(language) ? language : "ar";
}