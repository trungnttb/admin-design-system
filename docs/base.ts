import { repository } from "../package.json"

/** Where the site lies on its domain: "" at the root, "/admin-design-system" on GitHub Pages. The router adds it to its links, everything else needs it by hand. */
export const BASE = import.meta.env.BASE_URL.replace(/\/$/, "")
/** An app of its own, built beside the docs. */
export const ERP = `${BASE}/examples/erp/`
/** The source of all this on GitHub. */
export const REPOSITORY = repository.url.replace(/^git\+|\.git$/g, "")
