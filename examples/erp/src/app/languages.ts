/** Each language under its own name, whatever the current one is. */
export const LANGUAGES = { vi: "Tiếng Việt", en: "English", ja: "日本語" }

/** The first language of the browser that there is, from tags such as "ja-JP". English for everybody else. */
export const languageFor = (wanted: readonly string[]) =>
  (wanted
    .map((tag) => tag.toLowerCase().split("-")[0])
    .find((code) => Object.hasOwn(LANGUAGES, code)) ??
    "en") as keyof typeof LANGUAGES
