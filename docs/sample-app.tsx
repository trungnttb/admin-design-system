import { App } from "../screens/app"
import { AppProvider } from "../screens/context"
import { LANGUAGE_KEY, SAMPLE } from "./sample"

/** The app of `screens/`, in the language and the look of this site. */
export default function SampleApp() {
  return (
    <AppProvider languageKey={LANGUAGE_KEY}>
      <App basename={SAMPLE} />
    </AppProvider>
  )
}
