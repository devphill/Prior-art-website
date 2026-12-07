# Prior Art Studio · priorart.studio

Static site, no build step. Deploys to Vercel as is.

## Pages

- `/` → `index.html` (home, day theme)
- `/projects/no-sitting` → `projects/no-sitting/index.html` (project page, night theme)

## Structure

- `assets/css/site.css` shared styles and brand tokens
- `assets/js/hero.js` the hero animation (words converge into the ¹ on scroll). Variants: `?words=red` (default) or `?words=black`
- `assets/fonts/` Schibsted Grotesk (variable) and Courier Prime, self-hosted under the SIL Open Font License
- `assets/brand/` symbol mark in day, night, on-green and on-orange; wordmark in day and night. From the brand kit, never retyped
- `assets/img/no-sitting/` bench renders (crops from the pitch deck, low resolution; replace with masters)
- `favicon.ico`, `favicon.svg` the symbol on orange with a green ¹, per the brand book

## Local preview

Any static server works, for example:

    python3 -m http.server 8731

## Content rules

- Nothing unconfirmed is stated as fact: say TBA or TBC.
- Lowercase titles, CAPS labels, plain voice, no hype.
- The ¹ always points to the note "see everything before." on the same page. Three notes at most per page.
- Keep off the public site until confirmed: Bam Margera, the security skits, the film beyond "in development", the plaque wording, the 2027 timing, the shortlist of cities, GZA, NASA.
