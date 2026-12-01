import en from "./en.json";
import es from "./es.json";
import ptBR from "./pt-br.json";

const messages = {
  en,
  es,
  "pt-br": ptBR,
};

export type Locale = keyof typeof messages;

export function getMessages(locale: Locale) {
  return messages[locale] ?? messages.en;
}
