/*
  The order of the walk, in screen heights of scrolling. A name is a stop, where the camera
  stands still and only the light moves; a number is the travel between two stops.
  The page needs these numbers before the 3D code has loaded, so they live on their own.
*/
export const legs = [
  ['home', 0.95], 1.4,
  ['job0', 0.55], 0.6, ['job1', 0.45], 0.6, ['job2', 0.45], 0.6, ['job3', 0.45], 1.35,
  ['skills', 1.3], 0.8,
  ['work', 0.7], 0.6, ['earlier', 0.45], 0.85,
  ['about', 0.7], 0.6, ['papers', 0.5], 1.4,
  ['system', 1.1], 1.2,
  ['contact', 0.4],
]

// Stop -> [from, to].
export const marks = {}
let at = 0
for (const leg of legs) {
  if (Array.isArray(leg)) marks[leg[0]] = [at, (at += leg[1])]
  else at += leg
}
export const LENGTH = at

// Section -> its first and last stop.
export const sections = {
  home: ['home', 'home'],
  experience: ['job0', 'job3'],
  skills: ['skills', 'skills'],
  work: ['work', 'earlier'],
  about: ['about', 'papers'],
  system: ['system', 'system'],
  contact: ['contact', 'contact'],
}
// Inline style that puts a section at its place on the walk (only used by the 3D layout).
export const place = (id) => {
  const [a, b] = sections[id]
  return { '--from': +marks[a][0].toFixed(3), '--to': +marks[b][1].toFixed(3) }
}
