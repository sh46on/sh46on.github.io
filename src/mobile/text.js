export const two = (n) => String(n).padStart(2, '0')

// "Tools & workflow" becomes tools-workflow.ts
export const fileName = (title) => `${title.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '')}.ts`

// Issuer initials for the seal: "IBM · Cognitive Class" is IBM, "DeepLearning.AI" is DL.
export function initials(by) {
  const first = by.split('·')[0].trim(), word = first.split(' ')[0]
  return /^[A-Z]{2,4}$/.test(word) ? word : (first.match(/[A-Z]/g) || [first[0]]).slice(0, 2).join('')
}

// A short, stable "commit hash" for each education entry.
export function hash(text) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  return (h >>> 0).toString(16).padStart(8, '0').slice(0, 7)
}
