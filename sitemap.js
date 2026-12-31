// Blog entries come from the EmDash blog worker (service binding BLOG_WORKER) so new posts appear
// automatically. Any failure returns [] and the static sitemap is served exactly as before.
async function getBlogEntries(env) {
  if (!env || !env.BLOG_WORKER) return [];
  const get = async (u) => {
    const r = await env.BLOG_WORKER.fetch(new Request(u, { headers: { "User-Agent": "sitemap-merge" } }));
    return r.ok ? await r.text() : "";
  };
  const locs = (xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, "&"));
  try {
    const root = await get("https://www.eryc.my.id/blog/sitemap.xml");
    const xmls = /<sitemapindex/i.test(root)
      ? await Promise.all(locs(root).filter((u) => u.startsWith("https://www.eryc.my.id/blog/")).slice(0, 10).map(get))
      : [root];
    const out = [];
    for (const xml of xmls) {
      for (const m of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
        const loc = (m[1].match(/<loc>\s*([^<\s]+)\s*<\/loc>/) || [])[1];
        const lm = (m[1].match(/<lastmod>\s*([^<\s]+)\s*<\/lastmod>/) || [])[1];
        if (loc && loc.startsWith("https://www.eryc.my.id/blog/")) out.push({ loc: loc.replace(/&amp;/g, "&"), lastmod: lm });
      }
    }
    // the blog hub is only listed once there is at least one post (the empty hub is noindex)
    if (out.length && !out.some((e) => e.loc === "https://www.eryc.my.id/blog/")) {
      out.unshift({ loc: "https://www.eryc.my.id/blog/", lastmod: out[0].lastmod });
    }
    return out;
  } catch (_) {
    return [];
  }
}

const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;");

// Sitemap cache: the cron rebuilds it into SEO_PAYLOADS; requests serve the saved copy.
const SITEMAP_PAGES = ["/", "/about", "/glossary", "/case-studies/seo", "/case-studies/seo/eji", "/case-studies/edge-seo"];
// Fixed lastmod for the main pages. Change a date only when that page's content changes.
const SITEMAP_PAGE_LASTMOD = {
  "/": "2026-12-20",
  "/about": "2026-12-20",
  "/glossary": "2026-12-20",
  "/case-studies/seo": "2026-12-31",
  "/case-studies/seo/eji": "2027-01-01",
  "/case-studies/edge-seo": "2026-12-20"
};
const SITEMAP_CACHE_KEY = "__cache:sitemap-v1";

async function buildSitemaps(env) {
  const canonicalHost = "www.eryc.my.id";
  const blog = await getBlogEntries(env);
  let xml = '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">';
  SITEMAP_PAGES.forEach((path) => {
    const priority = path === "/" ? "1.0" : "0.7";
    xml += `<url><loc>https://${canonicalHost}${path}</loc><lastmod>${SITEMAP_PAGE_LASTMOD[path]}</lastmod><changefreq>weekly</changefreq><priority>${priority}</priority></url>`;
  });
  blog.forEach((e) => {
    const lm = e.lastmod ? `<lastmod>${esc(e.lastmod)}</lastmod>` : "";
    xml += `<url><loc>${esc(e.loc)}</loc>${lm}<changefreq>weekly</changefreq><priority>0.7</priority></url>`;
  });
  xml += "</urlset>";
  const txt = SITEMAP_PAGES.map((path) => `https://${canonicalHost}${path}`).concat(blog.map((e) => e.loc)).join("\n");
  return { xml, txt, blogCount: blog.length, builtAt: new Date().toISOString() };
}

// Called by the cron (scheduled handler in index.js) every 30 minutes.
export async function refreshSitemapCache(env) {
  if (!env || !env.SEO_PAYLOADS) return;
  const fresh = await buildSitemaps(env);
  const old = await env.SEO_PAYLOADS.get(SITEMAP_CACHE_KEY, { type: "json" }).catch(() => null);
  // Keep the saved copy if the blog Worker returned nothing this time.
  if (old && old.blogCount > 0 && fresh.blogCount === 0) return;
  if (old && old.xml === fresh.xml && old.txt === fresh.txt) return;
  await env.SEO_PAYLOADS.put(SITEMAP_CACHE_KEY, JSON.stringify(fresh));
}

async function getSitemaps(env) {
  if (env && env.SEO_PAYLOADS) {
    try {
      const saved = await env.SEO_PAYLOADS.get(SITEMAP_CACHE_KEY, { type: "json", cacheTtl: 300 });
      if (saved && saved.xml && saved.txt) return saved;
    } catch (_) {}
  }
  // No saved copy yet: build it now, like before, and save it for next time.
  const fresh = await buildSitemaps(env);
  if (env && env.SEO_PAYLOADS && fresh.blogCount > 0) {
    try {
      await env.SEO_PAYLOADS.put(SITEMAP_CACHE_KEY, JSON.stringify(fresh));
    } catch (_) {}
  }
  return fresh;
}

export async function handleSitemapRequest(url, env) {
  // --- 1. XML SITEMAP ---
  if (url.pathname === "/sitemap.xml" || url.pathname === "/sitemap.xml/") {
    const { xml } = await getSitemaps(env);
    return new Response(xml, {
      status: 200,
      headers: {
        "Content-Type": "application/xml; charset=UTF-8",
        "Cache-Control": "public, max-age=3600"
      }
    });
  }

  // --- 2. PLAIN TEXT SITEMAP (FALLBACK) ---
  if (url.pathname === "/sitemap.txt" || url.pathname === "/sitemap.txt/") {
    const { txt } = await getSitemaps(env);
    return new Response(txt, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=UTF-8",
        "Cache-Control": "public, max-age=3600"
      }
    });
  }

  return null;
}
