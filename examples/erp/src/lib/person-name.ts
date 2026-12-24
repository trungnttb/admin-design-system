const EAST_ASIAN = /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u

/** Two letters for an avatar. A Vietnamese name ends with the given name, so it takes the last two words: "Lê Quang Huy" is QH.
 *  A Japanese, Chinese or Korean name starts with the family name, and one letter of it is enough: "山田 太郎" is 山. */
export function initialsOf(name: string) {
  const words = name.trim().split(/\s+/)
  // By code point: a rare letter takes two places in a string.
  const firstOf = (word: string) => [...word][0] ?? ""
  if (EAST_ASIAN.test(words[0])) return firstOf(words[0])
  return words.slice(-2).map(firstOf).join("").toLocaleUpperCase()
}
