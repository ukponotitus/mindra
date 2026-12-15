// The "back soon" page mindra.online shows while MAINTENANCE is "on" in wrangler.jsonc (the API switched off to save
// money): what's happening, that accounts are safe, and how to reach Mindra meanwhile. The legal pages stay up, with the
// files they load, because Google, TikTok and Meta check them for Mindra's approvals.

const KEPT = ["/privacy", "/terms", "/data-deletion"];
const KEPT_FILES = ["/assets/", "/brand/", "/icons/", "/robots.txt", "/manifest.webmanifest", "/og-image.png", "/sw.js"];

/** Whether `path` is still served during maintenance: the legal pages and the files they need. */
export function stillServed(path) {
  const page = path.replace(/\.html$/, "").replace(/\/$/, "");
  return KEPT.includes(page) || KEPT_FILES.some((start) => path.startsWith(start));
}

const WHATSAPP = "https://wa.me/2348107249563?text=" + encodeURIComponent("Hi Mindra, I'd like to know when you're back.");
const SOCIALS = [
  ["Instagram", "https://www.instagram.com/mindraofficial/"],
  ["TikTok", "https://www.tiktok.com/@mindraofficial1"],
  ["X", "https://x.com/MindraOfficials"],
  ["YouTube", "https://www.youtube.com/@MindraOfficial-t5v"],
  ["LinkedIn", "https://www.linkedin.com/company/146879496/"],
];

const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Mindra is getting ready</title>
<link rel="icon" href="/icons/favicon.png">
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px;
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    background: #f8f8fb; color: #18181b; }
  main { width: 100%; max-width: 30rem; background: #fff; border: 1px solid #e4e4e7; border-radius: 16px; padding: 32px; }
  img { height: 40px; width: auto; display: block; }
  h1 { margin: 24px 0 8px; font-size: 1.5rem; line-height: 1.25; text-wrap: balance; }
  p { margin: 0 0 12px; color: #52525b; line-height: 1.55; text-wrap: pretty; }
  .actions { display: flex; flex-wrap: wrap; gap: 8px; margin: 20px 0 24px; }
  .button { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 0 18px;
    border-radius: 10px; font-weight: 600; text-decoration: none; font-size: 0.95rem; }
  .primary { background: #5b4fe9; color: #fff; }
  .secondary { border: 1px solid #e4e4e7; color: #18181b; }
  .button:focus-visible, a:focus-visible { outline: 2px solid #5b4fe9; outline-offset: 2px; }
  .socials { display: flex; flex-wrap: wrap; gap: 6px 14px; padding-top: 16px; border-top: 1px solid #e4e4e7; font-size: 0.9rem; }
  .socials a { color: #52525b; }
  footer { margin-top: 16px; font-size: 0.8rem; color: #71717a; }
  footer a { color: inherit; }
</style>
</head>
<body>
<main>
  <img src="/brand/mindra-logo.png" alt="Mindra">
  <h1>Mindra is getting ready for you</h1>
  <p>We're making Mindra better and will be back soon. Accounts and everything in them are safe.</p>
  <p>Want to know when we're back, or have a question? Message us.</p>
  <div class="actions">
    <a class="button primary" href="${WHATSAPP}">Message us on WhatsApp</a>
    <a class="button secondary" href="mailto:hello@mindra.online">Email hello@mindra.online</a>
  </div>
  <nav class="socials" aria-label="Mindra on social media">
    ${SOCIALS.map(([name, url]) => `<a href="${url}" rel="noopener">${name}</a>`).join("")}
  </nav>
  <footer>Mindra is a product of Nextjillion Limited. <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a></footer>
</main>
</body>
</html>`;

/** The page, as "temporarily unavailable" (503) so search engines keep the site's place and come back later. */
export function maintenancePage() {
  return new Response(PAGE, {
    status: 503,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Retry-After": "86400" },
  });
}
