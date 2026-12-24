import { createContext, useContext, useEffect, useState, type ReactNode } from "react"

import { LANGUAGE_KEY as KEY } from "./sample"
import { LANGUAGES, languageFor, text, type Both, type Language } from "./text"

function stored(): Language {
  try {
    const language = localStorage.getItem(KEY) ?? ""
    return Object.hasOwn(LANGUAGES, language) ? (language as Language) : languageFor(navigator.languages)
  } catch {
    return languageFor(navigator.languages)
  }
}

const Context = createContext<{ language: Language; setLanguage: (language: Language) => void } | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState(stored)
  useEffect(() => {
    document.documentElement.lang = language
    try {
      localStorage.setItem(KEY, language)
    } catch {
      // Storage is blocked: the choice lasts until the page is reloaded.
    }
  }, [language])
  // A framed page is a document of its own. Both follow a change in the other.
  useEffect(() => {
    const follow = () => setLanguage(stored())
    addEventListener("storage", follow)
    return () => removeEventListener("storage", follow)
  }, [])
  return <Context value={{ language, setLanguage }}>{children}</Context>
}

export function useLanguage() {
  const value = useContext(Context)
  if (!value) throw new Error("useLanguage must be used within LanguageProvider")
  const { language } = value
  return { ...value, t: text[language], pick: <Value,>(both: Both<Value>) => both[language] }
}
