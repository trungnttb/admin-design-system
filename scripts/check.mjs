// Builds the gallery, the sample screens and the docs, then checks them, two browsers at a time (BROWSERS=4 for more). Prints each check once it is complete.
import { spawn } from "node:child_process"

import { fewAtOnce } from "./browser.mjs"

const run = (args) =>
  new Promise((resolve) => {
    const start = Date.now()
    const child = spawn(process.execPath, args, { stdio: ["ignore", "pipe", "pipe"] })
    let output = ""
    child.stdout.on("data", (chunk) => (output += chunk))
    child.stderr.on("data", (chunk) => (output += chunk))
    child.on("close", (code) => {
      console.log(`\n${args.filter((arg) => arg !== VITE).join(" ")} (${Math.round((Date.now() - start) / 1000)}s)\n${output.trim()}`)
      resolve(code)
    })
  })
const all = async (...jobs) => (await fewAtOnce(jobs, run)).every((code) => code === 0) || process.exit(1)

const VITE = "node_modules/vite/bin/vite.js"
const shots = process.argv.slice(2).filter((arg) => arg.startsWith("--"))
const APPS = { gallery: [["scripts/check-gallery.mjs"], ["scripts/check-edges.mjs"]], screens: ["light", "dark", "macos", "tinted", "sidebars", "use"].map((part) => ["scripts/check-screens.mjs", part]), docs: ["pages", "use"].map((part) => ["scripts/check-docs.mjs", part]) }

/** `npm run check docs` checks one app only. Without a name, all of them. */
const named = process.argv.slice(2).filter((arg) => !arg.startsWith("--"))
const unknown = named.filter((name) => !(name in APPS))
if (unknown.length) {
  console.error(`No app called ${unknown.join(", ")}. There are ${Object.keys(APPS).join(", ")}.`)
  process.exit(1)
}
const apps = named.length ? named : Object.keys(APPS)
await all(...apps.map((app) => [VITE, "build", "--config", `${app}/vite.config.ts`, "--logLevel", "warn"]))
await all(...apps.flatMap((app) => APPS[app].map((job) => [...job, ...shots])))
