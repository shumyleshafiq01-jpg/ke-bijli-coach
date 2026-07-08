export type Locale = "en" | "ur" | "ur-roman";

export const locales: Locale[] = ["en", "ur", "ur-roman"];
export const defaultLocale: Locale = "ur-roman";

export const localeLabels: Record<Locale, string> = {
  en: "English",
  ur: "اردو",
  "ur-roman": "Roman Urdu",
};

export const localeDir: Record<Locale, "ltr" | "rtl"> = {
  en: "ltr",
  ur: "rtl",
  "ur-roman": "ltr",
};
