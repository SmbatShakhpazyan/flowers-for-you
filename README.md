# Forever in bloom

A little digital bouquet to send to someone you love. An original interactive recreation inspired by the pink particle flowers in [this Instagram reel](https://www.instagram.com/reel/DhCXpo8tAAj/).

The second experience at [`garden/`](https://smbatshakhpazyan.github.io/flowers-for-you/garden/) takes inspiration from [this selectable flower reel](https://www.instagram.com/reel/Dgh6WGWSBXl/): an immersive bouquet with red, pink, and white lilies, sunflowers, and blue orchids. Each flower has its own procedural geometry and fine petal filaments.

The pink lilies, wrapping paper, leaves, and ribbon are generated entirely with code. No libraries, external fonts, tracking, accounts, or downloaded artwork.

## Open

Visit the GitHub Pages URL shown in this repository's About section, or download the files and open `index.html` in a modern browser.

Drag the bouquet (or focus it and use arrow keys), replay its bloom, pause its motion, and open the love note. The page respects reduced motion and includes a Canvas fallback for browsers without WebGL.

## Personalize the link

Add `?to=Her%20Name` to the website URL to change the greeting. You can also add `&message=Your%20sweet%20message` to replace the note. Use `encodeURIComponent` when building a URL containing punctuation or line breaks. Link parameters are visible to anyone you share that link with.

The garden also accepts `?flower=red-lily`, `pink-lily`, `white-lily`, `sunflower`, or `blue-orchid` to choose its opening bouquet. Combine parameters with `&`.

For a permanent change, edit the greeting and note in `index.html`. Push changes to `main`; GitHub Pages publishes them automatically.

## Local preview

Run `python3 -m http.server 4173` in this folder and open `http://localhost:4173`.

## Hosting

This is a static GitHub Pages website served from the root of the `main` branch. There is no build step or backend.
