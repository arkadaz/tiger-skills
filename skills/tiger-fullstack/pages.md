# Public pages

For the pages Google must find, in `site/`.

## Public pages and SEO

The app sits behind sign-in, and Google never sees it. The pages Google must find are separate, such as the landing page, the pricing and the blog.

- They are Markdown files in `site/`, built by Hugo into plain HTML. Their text is in the page without JavaScript.
- The theme is PaperMod, copied into `site/themes/` at a commit that builds with the pinned Hugo. It writes the tags below from each page's front matter and `hugo.toml`, the share image from `params.images`, so nobody writes HTML. Every build runs with `--panicOnWarning`, so a theme that falls behind Hugo stops the build instead of quietly dropping tags.
- They are served at `/`, and the app at `/app/`. The app's answers carry `X-Robots-Tag: noindex`. `robots.txt` keeps out `/app/` and `/api/`.
- Each page has its own `<title>`, `<meta name="description">` and canonical URL. It has Open Graph tags (title, description, image), so a shared link shows a preview, and JSON-LD: PaperMod writes an Organization for the home page and an article for each other page. A page that needs another type, such as a Product, is a question for the user.
- Hugo writes `sitemap.xml`, and `robots.txt` from `layouts/robots.txt` with `enableRobotsTXT = true`. Kinds of page the site does not use are turned off with `disableKinds`, such as `["taxonomy", "term", "RSS"]`, so the sitemap lists only real pages. A page in two languages links each version to the other with `hreflang`.
- The pages pass Google's Core Web Vitals: the main content within 2.5 seconds, an answer to a tap within 200 milliseconds, and a layout shift below 0.1.
- A page that moved answers 301, from a line in the nginx config: `location = /old-page/ { return 301 /new-page/; }`. Hugo's `aliases` make a page that redirects with a 200, not a 301. A missing page answers a real 404.
- Public pages filled from the database, such as products or listings, are a question for the user. They cannot be static files.

## Prove it

| Run | Must show |
|---|---|
| `curl -s -o home.html http://localhost:8080/ && grep -F '<a sentence of the home page>' home.html` | the sentence: the public page has its text without JavaScript |
| `curl -s http://localhost:8080/robots.txt` | `Disallow: /app/` and `Disallow: /api/` |

The rows that use port 8080 follow "The port" in `containers.md`.

## Smells

| The smell | The fix |
|---|---|
| the landing page built in Flutter | a Hugo page |
| the app's pages in Google | `noindex` and `robots.txt` |
| hand-written HTML for the title, Open Graph or JSON-LD | the theme writes them from the front matter |
