/*
  The site has two versions with the same content (src/data.js):
    desktop  a building to walk through, for computers
    mobile   the red and black page, for phones and tablets
  PC is the question that decides. It is asked before the first paint in index.html, again in
  main.jsx when the window changes, and it wraps the styles in mobile/index.css and
  desktop/index.css, so keep those two files the same as this line.
*/
export const PC = '(min-width: 900px) and (min-aspect-ratio: 5/4) and (hover: hover) and (pointer: fine)'

// Computers that get the building in 3D. The others get the same rooms as a plain page.
export const FITS = '(min-width: 1024px) and (min-height: 600px) and (min-aspect-ratio: 5/4) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
