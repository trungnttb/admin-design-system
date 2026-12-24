import { App } from "../screens/app"
import { AppProvider } from "../screens/context"
import { LANGUAGE_KEY, SAMPLE } from "./sample"
import { languageFor } from "./text"

/** The app of `screens/`, in the language and the look of this site. */
export default function SampleApp() {
  return (
    <AppProvider languageKey={LANGUAGE_KEY} firstLanguage={languageFor(navigator.languages)}>
      <App basename={SAMPLE} />
    </AppProvider>
  )
}
