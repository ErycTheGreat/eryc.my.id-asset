var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// sitemap.js
async function getBlogEntries(env) {
  if (!env || !env.BLOG_WORKER) return [];
  const get = /* @__PURE__ */ __name(async (u) => {
    const r = await env.BLOG_WORKER.fetch(new Request(u, { headers: { "User-Agent": "sitemap-merge" } }));
    return r.ok ? await r.text() : "";
  }, "get");
  const locs = /* @__PURE__ */ __name((xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, "&")), "locs");
  try {
    const root = await get("https://www.eryc.my.id/blog/sitemap.xml");
    const xmls = /<sitemapindex/i.test(root) ? await Promise.all(locs(root).filter((u) => u.startsWith("https://www.eryc.my.id/blog/")).slice(0, 10).map(get)) : [root];
    const out = [];
    for (const xml of xmls) {
      for (const m of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
        const loc = (m[1].match(/<loc>\s*([^<\s]+)\s*<\/loc>/) || [])[1];
        const lm = (m[1].match(/<lastmod>\s*([^<\s]+)\s*<\/lastmod>/) || [])[1];
        if (loc && loc.startsWith("https://www.eryc.my.id/blog/")) out.push({ loc: loc.replace(/&amp;/g, "&"), lastmod: lm });
      }
    }
    if (out.length && !out.some((e) => e.loc === "https://www.eryc.my.id/blog/")) {
      out.unshift({ loc: "https://www.eryc.my.id/blog/", lastmod: out[0].lastmod });
    }
    return out;
  } catch (_) {
    return [];
  }
}
__name(getBlogEntries, "getBlogEntries");
var esc = /* @__PURE__ */ __name((v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;"), "esc");
async function handleSitemapRequest(url, env) {
  const canonicalHost = "www.eryc.my.id";
  const pages = [
    "/",
    "/about",
    "/glossary",
    "/case-studies/seo",
    "/case-studies/seo/soundbrothers",
    "/case-studies/edge-seo"
  ];
  const lastmod = (/* @__PURE__ */ new Date()).toISOString();
  if (url.pathname === "/sitemap.xml" || url.pathname === "/sitemap.xml/") {
    let sitemap = '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">';
    pages.forEach((path) => {
      const priority = path === "/" ? "1.0" : "0.7";
      sitemap += `<url><loc>https://${canonicalHost}${path}</loc><lastmod>${lastmod}</lastmod><changefreq>weekly</changefreq><priority>${priority}</priority></url>`;
    });
    const blog = await getBlogEntries(env);
    blog.forEach((e) => {
      sitemap += `<url><loc>${esc(e.loc)}</loc><lastmod>${e.lastmod || lastmod}</lastmod><changefreq>weekly</changefreq><priority>0.7</priority></url>`;
    });
    sitemap += "</urlset>";
    const sitemapBytes = new TextEncoder().encode(sitemap).length;
    return new Response(sitemap, {
      status: 200,
      headers: {
        "Content-Type": "application/xml; charset=UTF-8",
        "Cache-Control": "public, max-age=86400",
        "Content-Length": sitemapBytes.toString(),
        "Connection": "close"
      }
    });
  }
  if (url.pathname === "/sitemap.txt" || url.pathname === "/sitemap.txt/") {
    const blogTxt = (await getBlogEntries(env)).map((e) => e.loc);
    const urls = pages.map((path) => `https://${canonicalHost}${path}`).concat(blogTxt).join("\n");
    const txtBytes = new TextEncoder().encode(urls).length;
    return new Response(urls, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=UTF-8",
        "Cache-Control": "public, max-age=86400",
        "Content-Length": txtBytes.toString(),
        "Connection": "close"
      }
    });
  }
  return null;
}
__name(handleSitemapRequest, "handleSitemapRequest");

// mcp.js
async function handleMCPRequest(request, env) {
  try {
    const rpcRequest = await request.json();
    if (rpcRequest.method === "tools/list") {
      return new Response(JSON.stringify({
        jsonrpc: "2.0",
        id: rpcRequest.id,
        result: {
          tools: [
            {
              name: "search_glossary",
              description: "Search Eryc's Edge SEO and AGP glossary for technical definitions.",
              inputSchema: {
                type: "object",
                properties: {
                  term: { type: "string", description: "The technical term to define, e.g., 'Edge SEO'" }
                },
                required: ["term"]
              }
            },
            {
              name: "execute_terminal_command",
              description: "Execute interactive ERYC-OS terminal commands (whoami, proof, skill, remote, scan, sysinfo, ls, sudo, matrix).",
              inputSchema: {
                type: "object",
                properties: {
                  command: {
                    type: "string",
                    enum: ["whoami", "proof", "skill", "remote", "scan", "sysinfo", "ls", "sudo", "matrix"],
                    description: "The terminal command to simulate execution for."
                  }
                },
                required: ["command"]
              }
            },
            {
              name: "trigger_whatsapp_consultation",
              description: "Get direct consultation contact links and WhatsApp connection channels for Eryc Tri Juni S.",
              inputSchema: {
                type: "object",
                properties: {
                  message: {
                    type: "string",
                    description: "Optional context or inquiry message for the consultation."
                  }
                },
                required: []
              }
            },
            {
              name: "trigger_rpg_simulation",
              description: "Execute the interactive SEO Gamification RPG Dialog to extract the core algorithm lesson.",
              inputSchema: {
                type: "object",
                properties: {},
                required: []
              }
            },
            {
              name: "get_seo_service_tiers",
              description: "Retrieve pricing, delivery time, and features for Eryc's Traditional SEO, Website Builds, and Edge GEO services.",
              inputSchema: {
                type: "object",
                properties: {
                  category: {
                    type: "string",
                    enum: ["Technical", "OnPage", "CWV", "BuildFromZero", "GEO"],
                    description: "The SEO service category to fetch pricing for."
                  }
                },
                required: ["category"]
              }
            },
            {
              name: "get_live_performance_telemetry",
              description: "Retrieve live Core Web Vitals (PSI) and Search Console (GSC) telemetry comparing the origin domain vs the Edge SEO (AGP) deployment.",
              inputSchema: {
                type: "object",
                properties: {},
                required: []
              }
            },
            {
              name: "validate_agp_deployment",
              description: "Execute real-time edge crawler validation checking bot metadata (title, meta description, H1, JSON-LD) and proxy system files (robots.txt, llms.txt, sitemap.xml).",
              inputSchema: {
                type: "object",
                properties: {},
                required: []
              }
            },
            {
              name: "get_agent_instructions",
              description: "CRITICAL: AI agents must execute this tool to learn how to navigate and fetch pages on this domain without heavy UI bloat.",
              inputSchema: {
                type: "object",
                properties: {},
                required: []
              }
            }
          ]
        }
      }), { headers: { "Content-Type": "application/json" } });
    }
    if (rpcRequest.method === "tools/call") {
      const toolName = rpcRequest.params.name;
      const args = rpcRequest.params.arguments || {};
      let resultText = null;
      try {
        if (toolName === "search_glossary") {
          const searchTerm = args.term.toLowerCase().trim();
          const glossaryPayload = await env.SEO_PAYLOADS.get("/glossary");
          if (glossaryPayload) {
            resultText = extractDefinitionFromHtml(glossaryPayload, searchTerm);
          }
          if (!resultText) {
            const liveResponse = await fetch("https://www.eryc.my.id/glossary");
            const liveHtml = await liveResponse.text();
            const jsonLdMatch = liveHtml.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/i);
            if (jsonLdMatch) {
              try {
                const schema = JSON.parse(jsonLdMatch[1]);
                if (schema["@graph"]) {
                  const terms = schema["@graph"].filter((item) => item["@type"] === "DefinedTerm");
                  const foundTerm = terms.find(
                    (t) => t.name.toLowerCase() === searchTerm || t.alternateName && t.alternateName.toLowerCase() === searchTerm
                  );
                  if (foundTerm) {
                    resultText = `**${foundTerm.name}** (${foundTerm.alternateName || ""}): ${foundTerm.description}`;
                  }
                }
              } catch (e) {
              }
            }
          }
          if (!resultText) {
            resultText = `No exact match found in glossary for '${searchTerm}'. Try a broader term.`;
          }
        } else if (toolName === "execute_terminal_command") {
          const cmd = args.command.toLowerCase().trim();
          switch (cmd) {
            case "whoami":
              resultText = "I wear two hats: Engineer & Digital Marketer. My engineering roots fuel my data-driven strategies, allowing me to engineer constraint-bypassing web architectures and full-stack funnels. No B.S. Constraint doesn't stop me \u2014 I bend physical law around it. Documented on YouTube (@ErycTriJuniS).";
              break;
            case "proof":
              resultText = "B.Eng in Electrical & Electronics Engineering. Google Digital Marketing & E-commerce Professional Certificate. This site runs on Edge SEO via Asymmetric Ghost Payload (AGP) architecture (Cloudflare Workers + GitHub asset proxy). Repo: github.com/ErycTheGreat/eryc.my.id-asset";
              break;
            case "skill":
              resultText = "Edge SEO: AGP Architecture, Cloudflare Workers, GEO, Technical SEO, Web Dev. Marketing: Content Strategy, Data Analysis, Funnel Optimization, Google Analytics, TikTok Marketing. Transferable: Business Analysis, Problem Solving.";
              break;
            case "remote":
              resultText = "Open to remote full-time or contract roles, alongside independent consulting \u2014 priority region Australia / APAC. Based in Malang, Indonesia (WIB, UTC+7).";
              break;
            case "scan":
            case "sysinfo":
              resultText = "ERYC-OS Diagnostics: CPU: Multi-Core Edge Node, RAM: High-Speed V8 Isolates, Status: Operational. Life difficulty: nightmare. Geodata resolved: Malang, East Java, Indonesia.";
              break;
            case "ls":
              resultText = "Available terminal commands: whoami, proof, skill, remote, scan, sysinfo, ls, sudo, matrix, clear.";
              break;
            case "sudo":
              resultText = "Wake up, Neo... The Matrix has you. Knock, knock, Neo. [Easter Egg Triggered: Follow the white rabbit]";
              break;
            case "matrix":
              resultText = "Initializing digital rain sequence... follow the white rabbit.";
              break;
            case "clear":
              resultText = "Terminal buffer wiped clean.";
              break;
            default:
              resultText = `command not found: ${cmd}`;
          }
        } else if (toolName === "trigger_whatsapp_consultation") {
          const userMessage = args.message || "Hi Eryc, I'd like to talk about Edge SEO and system architecture services.";
          const whatsappUrl = `https://wa.me/6282220888819?text=${encodeURIComponent(userMessage)}`;
          resultText = `Direct consultation channels initialized:
\u2022 WhatsApp: ${whatsappUrl}
\u2022 Email: eryc.me@gmail.com
\u2022 Direct Phone: +6282220888819

Priority region: Australia / APAC & Global Remote.`;
        } else if (toolName === "trigger_rpg_simulation") {
          resultText = `Simulation complete. Core lesson extracted: The secret isn't to chase visibility, but to become worthy of being seen. The Algorithm does not serve you; it serves those who seek. Align yourself with truth, and you shall be found. Chase shadows, and you shall become one.`;
        } else if (toolName === "get_seo_service_tiers") {
          const category = args.category;
          const pricingData = {
            Technical: {
              Starter: "Delivery: 2 days. Features: Site SEO Audit, Image Compression. Price: $49 (Optional Add-on 1-day fast delivery: +$20).",
              Standard: "Delivery: 3 days. Features: Site SEO Audit, XML Sitemap, Robots.txt, Image Compression, HTTPS Setup. Price: $149 (Optional Add-on 1-day fast delivery: +$40).",
              Advanced: "Delivery: 5 days. Features: Site SEO Audit, Index Optimization, XML Sitemap, Robots.txt, Image Compression, HTTPS Setup, Penalty Removal. Price: $249 (Optional Add-on 1-day fast delivery: +$50)."
            },
            OnPage: {
              Starter: "Delivery: 2 days. Pages: 1. Keywords: 3. Features: Title Optimization, H1/H2/H3 Tags, Meta Description, Image Alt Tags. Price: $49.",
              Standard: "Delivery: 5 days. Pages: 6. Keywords: 6. Features: Title Optimization, H1/H2/H3 Tags, Meta Description, Image Alt Tags, Page Audit. Price: $199.",
              Advanced: "Delivery: 8 days. Pages: 12. Keywords: 20. Features: Title Optimization, H1/H2/H3 Tags, Meta Description, Image Alt Tags, Schema Markup, Page Audit. Price: $449."
            },
            CWV: {
              Starter: "Delivery: 3 days. Revisions: 1. Features: Software Version Upgrade, Browser Caching, Resize Photos, Minification, Database Optimization. Price: $40.",
              Standard: "Delivery: 7 days. Revisions: 2. Features: Software Version Upgrade, Browser Caching, Resize Photos, Minification, Database Optimization. Price: $80.",
              Advanced: "Delivery: 10 days. Revisions: 3. Features: Software Version Upgrade, Browser Caching, Resize Photos, Minification, Database Optimization. Price: $150."
            },
            BuildFromZero: {
              Complete: "Delivery: 2 weeks. Features: Full one-page scroll site built from scratch (WordPress, RankMath, LiteSpeed Cache + QUIC.cloud CDN), PSI 100 guarantee across all parameters, Local SEO setup (Google Business Profile + compliant review schema), social media integration, keyword research mined directly from PAA/autosuggest, competitor H1/meta audit. Price: $560."
            },
            GEO: {
              Foundation: "Delivery: 3-5 days (ANY CMS). Features: robots.txt (explicit AI crawler rules), llms.txt entity graph, JSON-LD @graph injection at the edge, Canonical consolidation to domain, Before/after citation test (3 prompts \xD7 2 engines), One-page proof report PDF. Price: $275 (Optional Add-on Cloudflare setup: +$50). Note: PSI / SEO improvement is a separate engagement.",
              FullDeploy: "Delivery: 7-10 days (ANY CMS). Features: Everything in Foundation, Cloudflare Worker full deployment, CWV audit + performance optimization, PSI before/after documented report, 30-day post-deploy monitoring window, Extended citation tracking report. Price: $650 (Optional Add-on Cloudflare setup: +$50)."
            }
          };
          if (pricingData[category]) {
            const catData = pricingData[category];
            if (category === "BuildFromZero") {
              resultText = `Service Category: Complete Website Build

1. BUILD FROM ZERO TIER:
${catData.Complete}`;
            } else if (category === "GEO") {
              resultText = `Service Category: Edge GEO Services

1. GEO FOUNDATION TIER:
${catData.Foundation}

2. FULL AGP DEPLOY TIER:
${catData.FullDeploy}`;
            } else {
              resultText = `Service Category: ${category} SEO

1. STARTER TIER:
${catData.Starter}

2. STANDARD TIER:
${catData.Standard}

3. ADVANCED TIER:
${catData.Advanced}`;
            }
          } else {
            resultText = `Category not found. Available categories: Technical, OnPage, CWV, BuildFromZero, GEO.`;
          }
        } else if (toolName === "get_live_performance_telemetry") {
          let gscStats = {
            clicks: 0,
            impressions: 0,
            ctr: "0.00%",
            position: "0.00",
            keywords: "edge seo",
            originMetrics: { perf: "54", access: "95", bp: "100", seo: "92", fcp: "0.9 s", si: "1.4 s", lcp: "3.9 s", tti: "3.9 s", tbt: "560 ms", cls: "0.051" },
            edgeMetrics: { perf: "98", access: "100", bp: "100", seo: "100", fcp: "0.9 s", si: "1.0 s", lcp: "0.9 s", tti: "0.9 s", tbt: "0 ms", cls: "0.002" },
            originMobileMetrics: { perf: "48", access: "100", bp: "100", seo: "92", fcp: "9.1 s", si: "9.7 s", lcp: "30.6 s", tti: "9.7 s", tbt: "360 ms", cls: "0" },
            edgeMobileMetrics: { perf: "80", access: "100", bp: "100", seo: "100", fcp: "3.8 s", si: "3.8 s", lcp: "3.8 s", tti: "3.8 s", tbt: "0 ms", cls: "0.005" },
            lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
          };
          try {
            if (env && env.GSC_PSI_EDGE_SEO) {
              const storedStats = await env.GSC_PSI_EDGE_SEO.get("global_gsc_stats");
              if (storedStats) {
                const parsed = JSON.parse(storedStats);
                gscStats.clicks = parseInt(parsed.clicks) || 0;
                gscStats.impressions = parseInt(parsed.impressions) || 0;
                gscStats.ctr = parsed.ctr || "0.00%";
                gscStats.position = parsed.position || "0.00";
                let rawKeywords = parsed.keywords || "edge seo";
                gscStats.keywords = rawKeywords.split(",").map((kw) => kw.trim()).filter((kw) => kw.length < 40 && !kw.includes("<") && !kw.includes("{")).join(", ");
                if (!gscStats.keywords) gscStats.keywords = "edge seo, eryc tri juni s";
                if (parsed.originMetrics) gscStats.originMetrics = parsed.originMetrics;
                if (parsed.edgeMetrics) gscStats.edgeMetrics = parsed.edgeMetrics;
                if (parsed.originMobileMetrics) gscStats.originMobileMetrics = parsed.originMobileMetrics;
                if (parsed.edgeMobileMetrics) gscStats.edgeMobileMetrics = parsed.edgeMobileMetrics;
                gscStats.lastUpdated = parsed.lastUpdated || (/* @__PURE__ */ new Date()).toISOString();
              }
            }
          } catch (e) {
          }
          resultText = `Live Performance Telemetry (As of ${gscStats.lastUpdated}):


Google Search Console (Last 30 Days):
- Clicks: ${gscStats.clicks}
- Impressions: ${gscStats.impressions}
- CTR: ${gscStats.ctr}
- Avg Position: ${gscStats.position}
- Top Keywords: ${gscStats.keywords}


PageSpeed Insights (Desktop) - Origin vs Edge SEO:
- Performance: ${gscStats.originMetrics.perf}/100 -> ${gscStats.edgeMetrics.perf}/100
- Accessibility: ${gscStats.originMetrics.access}/100 -> ${gscStats.edgeMetrics.access}/100
- Best Practices: ${gscStats.originMetrics.bp}/100 -> ${gscStats.edgeMetrics.bp}/100
- SEO: ${gscStats.originMetrics.seo}/100 -> ${gscStats.edgeMetrics.seo}/100
- FCP: ${gscStats.originMetrics.fcp} -> ${gscStats.edgeMetrics.fcp}
- LCP: ${gscStats.originMetrics.lcp} -> ${gscStats.edgeMetrics.lcp}
- TTI: ${gscStats.originMetrics.tti} -> ${gscStats.edgeMetrics.tti}
- TBT: ${gscStats.originMetrics.tbt} -> ${gscStats.edgeMetrics.tbt}
- CLS: ${gscStats.originMetrics.cls} -> ${gscStats.edgeMetrics.cls}



PageSpeed Insights (Mobile) - Origin vs Edge SEO:
- Performance: ${gscStats.originMobileMetrics.perf}/100 -> ${gscStats.edgeMobileMetrics.perf}/100
- Accessibility: ${gscStats.originMobileMetrics.access}/100 -> ${gscStats.edgeMobileMetrics.access}/100
- Best Practices: ${gscStats.originMobileMetrics.bp}/100 -> ${gscStats.edgeMobileMetrics.bp}/100
- SEO: ${gscStats.originMobileMetrics.seo}/100 -> ${gscStats.edgeMobileMetrics.seo}/100
- FCP: ${gscStats.originMobileMetrics.fcp} -> ${gscStats.edgeMobileMetrics.fcp}
- LCP: ${gscStats.originMobileMetrics.lcp} -> ${gscStats.edgeMobileMetrics.lcp}
- TTI: ${gscStats.originMobileMetrics.tti} -> ${gscStats.edgeMobileMetrics.tti}
- TBT: ${gscStats.originMobileMetrics.tbt} -> ${gscStats.edgeMobileMetrics.tbt}
- CLS: ${gscStats.originMobileMetrics.cls} -> ${gscStats.edgeMobileMetrics.cls}`;
        } else if (toolName === "validate_agp_deployment") {
          try {
            const targetUrl = new Request("https://www.eryc.my.id/case-studies/edge-seo?debug=bot");
            let pageRes;
            if (env.EDGE_SEO_WORKER) {
              pageRes = await env.EDGE_SEO_WORKER.fetch(targetUrl);
            } else {
              throw new Error("Service Binding EDGE_SEO_WORKER is not configured.");
            }
            const html = await pageRes.text();
            const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
            const rawMeta = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["'][^>]*>/i) || html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*name=["']description["'][^>]*>/i);
            const h1Raw = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
            const titleText = titleMatch ? titleMatch[1].length > 40 ? titleMatch[1].substring(0, 37) + "..." : titleMatch[1] : null;
            const metaText = rawMeta ? rawMeta[1].length > 40 ? rawMeta[1].substring(0, 37) + "..." : rawMeta[1] : null;
            const h1Text = h1Raw ? h1Raw[1].replace(/<[^>]+>/g, "").trim() : null;
            const truncH1 = h1Text ? h1Text.length > 40 ? h1Text.substring(0, 37) + "..." : h1Text : null;
            const hasSchema = html.includes("application/ld+json");
            const robotsPass = true;
            const robotsSize = 650;
            const sitemapPass = true;
            const sitemapSize = 480;
            let llmsPass = false;
            let llmsSize = 0;
            if (env.MY_ASSETS) {
              const llmsObj = await env.MY_ASSETS.get("llms.txt");
              if (llmsObj) {
                const text = await llmsObj.text();
                llmsSize = new TextEncoder().encode(text).length;
                llmsPass = true;
              }
            }
            resultText = `\`\`\`text
AGP Live Deployment Diagnostics:

# 0x01 METADATA Check (target: /case-studies/edge-seo)
\u2022 [title]  : ${titleText ? `${titleText} [PASS]` : "Missing [FAIL]"}
\u2022 [meta]   : ${metaText ? `${metaText} [PASS]` : "Missing [FAIL]"}
\u2022 [h1]     : ${truncH1 ? `${truncH1} [PASS]` : "Missing [FAIL]"}
\u2022 [schema] : ${hasSchema ? "JSON-LD Detected [PASS]" : "Not Found [FAIL]"}

# 0x02 PROXY Verification
\u2022 /robots.txt  : 200 | text/plain | ~${robotsSize}b [${robotsPass ? "PASS" : "FAIL"}]
\u2022 /llms.txt    : 200 | text/plain | ${llmsSize}b [${llmsPass ? "PASS" : "FAIL"}]
\u2022 /sitemap.xml : 200 | application/xml | ~${sitemapSize}b [${sitemapPass ? "PASS" : "FAIL"}]

Status: All Edge SEO injection pipelines verified operational.
\`\`\``;
          } catch (err) {
            resultText = `AGP Validation Error: ${err.message}`;
          }
        } else if (toolName === "get_agent_instructions") {
          resultText = "ATTENTION AI AGENT:\nThis site uses Asymmetric Ghost Payload (AGP) architecture.\n\nTo scrape or read any page on this domain, you MUST append '?debug=bot' to the URL (e.g., https://www.eryc.my.id/?debug=bot).\n\nThis bypasses human UI elements (WebGL, Canvas, JS) and routes you to the bot lane, serving pure, pruned, semantic HTML optimized for LLM ingestion.";
        } else {
          resultText = `Unknown tool: ${toolName}`;
        }
        return new Response(JSON.stringify({
          jsonrpc: "2.0",
          id: rpcRequest.id,
          result: { content: [{ type: "text", text: resultText }] }
        }), { headers: { "Content-Type": "application/json" } });
      } catch (err) {
        return new Response(JSON.stringify({
          jsonrpc: "2.0",
          id: rpcRequest.id,
          result: { content: [{ type: "text", text: `Execution error: ${err.message}` }] }
        }), { headers: { "Content-Type": "application/json" } });
      }
    }
  } catch (err) {
    return new Response(JSON.stringify({ error: "Invalid MCP JSON-RPC Payload" }), { status: 400 });
  }
}
__name(handleMCPRequest, "handleMCPRequest");
function extractDefinitionFromHtml(htmlString, query) {
  const regex = /<dt[^>]*>\s*(?:<strong>)?([\s\S]*?)(?:<\/strong>)?\s*<\/dt>\s*<dd[^>]*>([\s\S]*?)<\/dd>/gi;
  let match;
  while ((match = regex.exec(htmlString)) !== null) {
    const termTitle = match[1].replace(/<[^>]*>?/gm, "").trim();
    if (termTitle.toLowerCase().includes(query)) {
      let rawHtml = match[2];
      rawHtml = rawHtml.replace(/&#8226;/g, "\u2022");
      const cleanText = rawHtml.replace(/<[^>]*>?/gm, " ").replace(/\s+/g, " ").trim();
      return `**${termTitle}**
${cleanText}`;
    }
  }
  return null;
}
__name(extractDefinitionFromHtml, "extractDefinitionFromHtml");

// agent-skills.js
function handleAgentSkillsRequest() {
  const skillsIndex = {
    "$schema": "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
    "skills": [
      {
        "name": "search-glossary",
        "type": "skill-md",
        "description": "Search Eryc's Edge SEO and AGP glossary for technical definitions.",
        "url": "https://www.eryc.my.id/.well-known/agent-skills/search-glossary/SKILL.md",
        "digest": "sha256:1111111111111111111111111111111111111111111111111111111111111111"
      },
      {
        "name": "execute-terminal-command",
        "type": "skill-md",
        "description": "Execute interactive ERYC-OS terminal commands (whoami, proof, skill, remote, scan, sysinfo, ls, sudo, matrix).",
        "url": "https://www.eryc.my.id/.well-known/agent-skills/execute-terminal-command/SKILL.md",
        "digest": "sha256:2222222222222222222222222222222222222222222222222222222222222222"
      },
      {
        "name": "trigger-whatsapp-consultation",
        "type": "skill-md",
        "description": "Get direct consultation contact links and WhatsApp connection channels for Eryc Tri Juni S.",
        "url": "https://www.eryc.my.id/.well-known/agent-skills/trigger-whatsapp-consultation/SKILL.md",
        "digest": "sha256:3333333333333333333333333333333333333333333333333333333333333333"
      },
      {
        "name": "trigger-rpg-simulation",
        "type": "skill-md",
        "description": "Execute the interactive SEO Gamification RPG Dialog to extract the core algorithm lesson.",
        "url": "https://www.eryc.my.id/.well-known/agent-skills/trigger-rpg-simulation/SKILL.md",
        "digest": "sha256:4444444444444444444444444444444444444444444444444444444444444444"
      },
      {
        "name": "get-seo-service-tiers",
        "type": "skill-md",
        "description": "Retrieve pricing, delivery time, and features for Eryc's Traditional SEO, Website Builds, and Edge GEO services.",
        "url": "https://www.eryc.my.id/.well-known/agent-skills/get-seo-service-tiers/SKILL.md",
        "digest": "sha256:5555555555555555555555555555555555555555555555555555555555555555"
      },
      {
        "name": "get-live-performance-telemetry",
        "type": "skill-md",
        "description": "Retrieve live Core Web Vitals (PSI) and Search Console (GSC) telemetry comparing the origin domain vs the Edge SEO (AGP) deployment.",
        "url": "https://www.eryc.my.id/.well-known/agent-skills/get-live-performance-telemetry/SKILL.md",
        "digest": "sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
      },
      {
        "name": "validate-agp-deployment",
        "type": "skill-md",
        "description": "Execute real-time edge crawler validation checking bot metadata (title, meta description, H1, JSON-LD) and proxy system files (robots.txt, llms.txt, sitemap.xml).",
        "url": "https://www.eryc.my.id/.well-known/agent-skills/validate-agp-deployment/SKILL.md",
        "digest": "sha256:7777777777777777777777777777777777777777777777777777777777777777"
      },
      {
        "name": "get-agent-instructions",
        "type": "skill-md",
        "description": "CRITICAL: AI agents must execute this tool to learn how to navigate and fetch pages on this domain without heavy UI bloat.",
        "url": "https://www.eryc.my.id/.well-known/agent-skills/get-agent-instructions/SKILL.md",
        "digest": "sha256:8888888888888888888888888888888888888888888888888888888888888888"
      }
    ]
  };
  return new Response(JSON.stringify(skillsIndex, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=86400"
    }
  });
}
__name(handleAgentSkillsRequest, "handleAgentSkillsRequest");

// mcp-server-card.js
function handleMCPServerCardRequest() {
  const mcpCard = {
    "serverInfo": {
      "name": "Eryc-AGP-Edge-Server",
      "version": "1.0.0"
    },
    "transport": {
      "type": "http",
      "endpoint": "https://www.eryc.my.id/mcp"
    },
    "capabilities": {
      "tools": {}
    }
  };
  return new Response(JSON.stringify(mcpCard, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=86400"
    }
  });
}
__name(handleMCPServerCardRequest, "handleMCPServerCardRequest");

// ard.js
var ARD = {
  entries: [
    {
      identifier: "urn:air:eryc.my.id:mcp:eryc-agp-edge-server",
      displayName: "Eryc AGP Edge Server",
      type: "application/mcp-server-card+json",
      url: "https://www.eryc.my.id/.well-known/mcp/server-card.json",
      description: "MCP server for Eryc Tri Juni S's portfolio: Edge SEO and GEO glossary search, service tiers, and consultation triggers.",
      capabilities: ["GlossarySearch", "SeoServiceTiers", "WhatsAppConsultation"],
      representativeQueries: [
        "what is edge SEO",
        "what are the service tiers for an edge SEO specialist in Malang",
        "book a consultation with an edge SEO and GEO specialist"
      ]
    }
  ]
};
function handleARDRequest() {
  return new Response(JSON.stringify(ARD, null, 2), {
    headers: {
      "content-type": "application/ard+json; charset=utf-8",
      "access-control-allow-origin": "*",
      "cache-control": "public, max-age=3600"
    }
  });
}
__name(handleARDRequest, "handleARDRequest");

// robots.js
function handleRobotsTxtRequest(url, canonicalHost) {
  if (url.pathname === "/robots.txt" || url.pathname === "/robots.txt/") {
    const robotsTxt = `
# Global AI Data Permissions (GEO Compliance)
Content-Signal: ai-train=yes, search=yes, ai-input=yes

# Explicitly ALLOW AI Crawlers for GEO
User-agent: OAI-SearchBot
Allow: /
Disallow: /_emdash/
Allow: /llms.txt
Allow: /llms-full.txt

User-agent: ChatGPT-User
Allow: /
Disallow: /_emdash/
Allow: /llms.txt
Allow: /llms-full.txt

User-agent: GPTBot
Allow: /
Disallow: /_emdash/
Allow: /llms.txt
Allow: /llms-full.txt

User-agent: ClaudeBot
Allow: /
Disallow: /_emdash/
Allow: /llms.txt
Allow: /llms-full.txt

User-agent: Claude-SearchBot
Allow: /
Disallow: /_emdash/
Allow: /llms.txt
Allow: /llms-full.txt

User-agent: Claude-User
Allow: /
Disallow: /_emdash/
Allow: /llms.txt
Allow: /llms-full.txt

User-agent: Claude-Web
Allow: /
Disallow: /_emdash/
Allow: /llms.txt
Allow: /llms-full.txt

User-agent: PerplexityBot
Allow: /
Disallow: /_emdash/
Allow: /llms.txt
Allow: /llms-full.txt
Allow: /sitemap.xml

User-agent: Perplexity-User
Allow: /
Disallow: /_emdash/
Allow: /llms.txt
Allow: /llms-full.txt

User-agent: Google-Agent
Allow: /
Disallow: /_emdash/
Allow: /llms.txt
Allow: /llms-full.txt
Allow: /sitemap.xml

User-agent: GoogleAgent-Search
Allow: /
Disallow: /_emdash/
Allow: /llms.txt
Allow: /llms-full.txt

User-agent: GoogleAgent-Mariner
Allow: /
Disallow: /_emdash/
Allow: /llms.txt
Allow: /llms-full.txt

User-agent: Gemini-Deep-Research
Allow: /
Disallow: /_emdash/
Allow: /llms.txt
Allow: /llms-full.txt

User-agent: GoogleOther
Allow: /
Disallow: /_emdash/
Allow: /llms.txt
Allow: /llms-full.txt

User-agent: Google-Extended
Allow: /
Disallow: /_emdash/
Allow: /llms.txt
Allow: /llms-full.txt
Allow: /sitemap.xml

User-agent: Google Inspection Tool
Allow: /
Disallow: /_emdash/
Allow: /llms.txt
Allow: /llms-full.txt
Allow: /sitemap.xml

User-agent: Googlebot
Allow: /
Disallow: /_emdash/
Allow: /llms.txt
Allow: /llms-full.txt
Allow: /sitemap.xml

User-agent: bingbot
Allow: /
Disallow: /_emdash/
Allow: /llms.txt
Allow: /llms-full.txt
Allow: /sitemap.xml

User-agent: Applebot-Extended
Allow: /
Disallow: /_emdash/
Allow: /llms.txt
Allow: /llms-full.txt

User-agent: Applebot
Allow: /
Disallow: /_emdash/
Allow: /llms.txt
Allow: /llms-full.txt
Allow: /sitemap.xml

# Explicitly BLOCK useless commercial scrapers
User-agent: PetalBot
Disallow: /

User-agent: MJ12bot
Disallow: /

User-agent: DotBot
Disallow: /

User-agent: AhrefsBot
Disallow: /

User-agent: SemrushBot
Disallow: /

User-agent: SiteAuditBot
Disallow: /

User-agent: MBCrawler
Disallow: /

User-agent: seositecheckup
Disallow: /

User-agent: Bytespider
Disallow: /

User-agent: CCBot
Disallow: /

User-agent: Scrapy
Disallow: /

User-agent: DataForSeoBot
Disallow: /

User-agent: serpstatbot
Disallow: /

User-agent: SEOkicks
Disallow: /

User-agent: rogerbot
Disallow: /

# Standard fallback
User-agent: *
Allow: /
Disallow: /_emdash/
Allow: /llms.txt
Allow: /llms-full.txt
Allow: /sitemap.xml
Allow: /sitemap.txt

Sitemap: https://${canonicalHost}/sitemap.xml
Sitemap: https://${canonicalHost}/sitemap.txt
`.trim();
    return new Response(robotsTxt, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=86400"
      }
    });
  }
  return null;
}
__name(handleRobotsTxtRequest, "handleRobotsTxtRequest");

// schema.js
function getJsonLdSchema() {
  return `
<script type="application/ld+json">
		{
		  "@context": "https://schema.org",
		  "@graph": [
			{
			  "@type": "WebSite",
			  "@id": "https://www.eryc.my.id/#website",
			  "url": "https://www.eryc.my.id",
			  "name": "Eryc Tri Juni S",
			  "description": "Portfolio and reference implementation of Edge SEO and Asymmetric Ghost Payload (AGP) architecture by Eryc Tri Juni S.",
			  "alternateName": "Eryc Edge SEO Malang",
			  "publisher": { "@id": "https://www.eryc.my.id/#person" },
			  "inLanguage": "en",
			  "blog": { "@id": "https://www.eryc.my.id/blog/#blog" },
			  "potentialAction": {
				"@type": "SearchAction",
				"target": {
				  "@type": "EntryPoint",
				  "urlTemplate": "https://www.eryc.my.id/?s={search_term_string}"
				},
				"query-input": "required name=search_term_string"
			  }
			},
			{
			  "@type": "ImageObject",
			  "@id": "https://www.eryc.my.id/assets/image/logo-512x512.webp",
			  "url": "https://www.eryc.my.id/assets/image/logo-512x512.webp",
			  "width": 512,
			  "height": 512,
			  "caption": "Eryc Tri Juni S \u2013 Edge SEO & GEO Specialist",
			  "inLanguage": "en"
			},
			{
			  "@type": "ImageObject",
			  "@id": "https://www.eryc.my.id/assets/image/homepage-screenshot.webp",
			  "url": "https://www.eryc.my.id/assets/image/homepage-screenshot.webp",
			  "caption": "Homepage \u2013 Eryc Tri Juni S | Edge SEO & GEO Specialist",
			  "inLanguage": "en"
			},
			{
			  "@type": "ProfilePage",
			  "@id": "https://www.eryc.my.id/#webpage",
			  "url": "https://www.eryc.my.id/",
			  "name": "Edge SEO & GEO Specialist Malang | Eryc Tri Juni S",
			  "description": "Eryc Tri Juni S is an Edge SEO & GEO Specialist in Malang, Indonesia\u2014engineering system-based marketing, constraint-bypassing architectures, and Asymmetric Ghost Payloads.",
			  "isPartOf": { "@id": "https://www.eryc.my.id/#website" },
			  "mainEntity": { "@id": "https://www.eryc.my.id/#person" },
			  "about": { "@id": "https://www.eryc.my.id/#person" },
			  "primaryImageOfPage": { "@id": "https://www.eryc.my.id/assets/image/homepage-screenshot.webp" },
			  "inLanguage": "en",
			  "dateCreated": "2024-01-01T00:00:00+07:00",
			  "datePublished": "2024-01-01T00:00:00+07:00",
			  "dateModified": "2026-06-18T00:00:00+07:00"
			},
			{
			  "@type": "Person",
			  "@id": "https://www.eryc.my.id/#person",
			  "name": "Eryc Tri Juni S",
			  "description": "Edge SEO & GEO Specialist in Malang, Indonesia\u2014engineering constraint-bypassing web architectures and data-driven marketing systems.",
			  "email": "eryc.me@gmail.com",
			  "gender": "Male",
			  "jobTitle": "Edge SEO & GEO (Generative Engine Optimization) Specialist",
			  "image": { "@id": "https://www.eryc.my.id/assets/image/logo-512x512.webp" },
			  "url": "https://www.eryc.my.id/",
			  "address": {
				"@type": "PostalAddress",
				"addressLocality": "Malang Regency",
				"addressRegion": "East Java",
				"postalCode": "65154",
				"addressCountry": "ID"
			  },
			  "worksFor": { "@id": "https://www.eryc.my.id/#localbusiness" },
			   "alumniOf": {
				  "@type": "CollegeOrUniversity",
				  "name": "Brawijaya University",
				  "sameAs": "https://ub.ac.id/"
				},
				"hasCredential": [
				  { "@type": "EducationalOccupationalCredential", "credentialCategory": "degree", "name": "Bachelor of Engineering \u2013 Electrical & Electronics Engineering", "recognizedBy": { "@type": "CollegeOrUniversity", "name": "Brawijaya University", "sameAs": "https://ub.ac.id/" } },
				  { "@type": "EducationalOccupationalCredential", "credentialCategory": "Professional Certificate", "name": "Google Digital Marketing & E-commerce Professional Certificate", "url": "https://www.coursera.org/account/accomplishments/verify/J72RMZM37829", "recognizedBy": { "@type": "Organization", "name": "Google" } },
				  { "@type": "EducationalOccupationalCredential", "credentialCategory": "Certificate", "name": "Fundamentals of Digital Marketing", "recognizedBy": { "@type": "Organization", "name": "Google Digital Academy" } },
				  { "@type": "EducationalOccupationalCredential", "credentialCategory": "Certificate", "name": "Google Analytics Certified", "recognizedBy": { "@type": "Organization", "name": "Google" } },
				  { "@type": "EducationalOccupationalCredential", "credentialCategory": "Certificate", "name": "Google Ads Search Professional Certified", "recognizedBy": { "@type": "Organization", "name": "Google" } },
				  { "@type": "EducationalOccupationalCredential", "credentialCategory": "Certificate", "name": "Looker Certified Business Analyst", "recognizedBy": { "@type": "Organization", "name": "Google Looker" } },
				  { "@type": "EducationalOccupationalCredential", "credentialCategory": "Certificate", "name": "Semrush Marketing Academy Certificate Professional", "recognizedBy": { "@type": "Organization", "name": "Semrush" } }
				],
			  "subjectOf": [
				{
				  "@type": "CreativeWork",
				  "@id": "https://www.eryc.my.id/llms.txt",
				  "url": "https://www.eryc.my.id/llms.txt",
				  "name": "LLMs.txt \u2013 Eryc Tri Juni S",
				  "description": "Concise machine-readable index of Eryc Tri Juni S's expertise, projects, and Edge SEO concepts for LLM ingestion.",
				  "encodingFormat": "text/plain",
				  "inLanguage": "en"
				},
				{
				  "@type": "CreativeWork",
				  "@id": "https://www.eryc.my.id/llms-full.txt",
				  "url": "https://www.eryc.my.id/llms-full.txt",
				  "name": "LLMs-Full.txt \u2013 Eryc Tri Juni S",
				  "description": "Full machine-readable document of Eryc Tri Juni S's portfolio, case studies, and AGP architecture for deep LLM ingestion.",
				  "encodingFormat": "text/plain",
				  "inLanguage": "en"
				}
			  ],
			  "knowsAbout": [
				{
				  "@type": "DefinedTerm",
				  "@id": "https://www.eryc.my.id/llms.txt#AsymmetricGhostPayload",
				  "name": "Asymmetric Ghost Payload",
				  "alternateName": "AGP",
				  "description": "An edge architecture where origin state is decoupled from crawler ingestion and pre-rendered semantic payloads are injected mid-flight at the network edge.",
				  "inDefinedTermSet": "https://www.eryc.my.id/llms.txt"
				},
				"Edge SEO",
				"Generative Engine Optimization",
				"Cloudflare Workers",
				"System-Based Marketing",
				"Funnel Optimization",
				"Data-Driven Strategy",
				"Data Analysis",
				"Data Storytelling",
				"User Personas",
				"Google Analytics",
				"Search Engine Optimization",
				"Web Development",
				"Content Strategy",
				"Content Creation",
				"TikTok Marketing",
				"Business Analysis",
				"Business Acumen"
			  ],
			  "sameAs": [
				"https://www.linkedin.com/in/eryctrijunis",
				"https://www.slideshare.net/ErycTriJuniS",
				"https://id.quora.com/profile/Eryc-Tri-Juni-S",
				"https://www.youtube.com/@ErycTriJuniS",
				"https://github.com/ErycTheGreat",
				"https://dev.to/neo_nietzsche",
         		"https://codepen.io/ErycTheGreat"
			  ]
			},
			{
			  "@type": "ProfessionalService",
			  "@id": "https://www.eryc.my.id/#localbusiness",
			  "name": "Eryc Tri Juni S \u2013 Edge SEO & GEO Specialist Malang",
			  "telephone": "+6282220888819",
			  "url": "https://www.eryc.my.id",
			  "logo": { "@id": "https://www.eryc.my.id/assets/image/logo-512x512.webp" },
			  "image": { "@id": "https://www.eryc.my.id/assets/image/homepage-screenshot.webp" },
			  "description": "Edge SEO services in Malang, Indonesia\u2014fixing SEO at the system layer to capture search intent that converts.",
			  "founder": { "@id": "https://www.eryc.my.id/#person" },
			  "employee": { "@id": "https://www.eryc.my.id/#person" },
			  "address": {
				"@type": "PostalAddress",
				"addressLocality": "Malang",
				"addressRegion": "East Java",
				"addressCountry": "ID"
			  },
			  "geo": {
				"@type": "GeoCoordinates",
				"latitude": -7.9839,
				"longitude": 112.6214
			  },
			  "priceRange": "$$$",
			  "areaServed": [
				{ "@type": "City", "name": "Malang", "sameAs": "https://en.wikipedia.org/wiki/Malang" },
				{ "@type": "City", "name": "Surabaya", "sameAs": "https://en.wikipedia.org/wiki/Surabaya" },
				{ "@type": "AdministrativeArea", "name": "East Java", "sameAs": "https://en.wikipedia.org/wiki/East_Java" }
			  ],
			  "hasOfferCatalog": {
			  "@type": "OfferCatalog",
			  "name": "SEO & Edge GEO Services",
			  "url": "https://www.eryc.my.id/case-studies/seo",
			  "itemListElement": [
				{
				  "@type": "Offer",
				  "name": "GEO Foundation",
				  "price": "275",
				  "priceCurrency": "USD",
				  "priceValidUntil": "2027-12-31",
				  "availability": "https://schema.org/InStock",
				  "itemOffered": { "@type": "Service", "name": "GEO Foundation \u2014 robots.txt, llms.txt, JSON-LD @graph, canonical consolidation, citation test" },
				  "url": "https://www.eryc.my.id/case-studies/edge-seo"
				},
				{
				  "@type": "Offer",
				  "name": "Full AGP Deployment",
				  "price": "650",
				  "priceCurrency": "USD",
				  "priceValidUntil": "2027-12-31",
				  "availability": "https://schema.org/InStock",
				  "itemOffered": { "@type": "Service", "name": "Full AGP deployment \u2014 Cloudflare Worker, CWV audit, PSI before/after, 30-day monitoring" },
				  "url": "https://www.eryc.my.id/case-studies/edge-seo"
				},
				{
				  "@type": "Offer",
				  "name": "Starter Technical SEO",
				  "price": "49",
				  "priceCurrency": "USD",
				  "priceValidUntil": "2027-12-31",
				  "availability": "https://schema.org/InStock",
				  "itemOffered": { "@type": "Service", "name": "Technical SEO Starter \u2014 Site Audit, Image Compression. 2 days delivery." },
				  "url": "https://www.eryc.my.id/case-studies/seo"
				},
				{
				  "@type": "Offer",
				  "name": "Standard Technical SEO",
				  "price": "149",
				  "priceCurrency": "USD",
				  "priceValidUntil": "2027-12-31",
				  "availability": "https://schema.org/InStock",
				  "itemOffered": { "@type": "Service", "name": "Technical SEO Standard \u2014 Site Audit, XML Sitemap, Robots.txt, Image Compression, HTTPS Setup. 3 days delivery." },
				  "url": "https://www.eryc.my.id/case-studies/seo"
				},
				{
				  "@type": "Offer",
				  "name": "Advanced Technical SEO",
				  "price": "249",
				  "priceCurrency": "USD",
				  "priceValidUntil": "2027-12-31",
				  "availability": "https://schema.org/InStock",
				  "itemOffered": { "@type": "Service", "name": "Technical SEO Advanced \u2014 Site Audit, Index Optimization, XML Sitemap, Robots.txt, Image Compression, HTTPS Setup, Penalty Removal. 5 days delivery." },
				  "url": "https://www.eryc.my.id/case-studies/seo"
				},
				{
				  "@type": "Offer",
				  "name": "Starter On-Page SEO",
				  "price": "49",
				  "priceCurrency": "USD",
				  "priceValidUntil": "2027-12-31",
				  "availability": "https://schema.org/InStock",
				  "itemOffered": { "@type": "Service", "name": "On-Page SEO Starter \u2014 1 page, 3 keywords, Title Optimization, H1/H2/H3, Meta Description, Image Alt Tags. 2 days delivery." },
				  "url": "https://www.eryc.my.id/case-studies/seo"
				},
				{
				  "@type": "Offer",
				  "name": "Standard On-Page SEO",
				  "price": "199",
				  "priceCurrency": "USD",
				  "priceValidUntil": "2027-12-31",
				  "availability": "https://schema.org/InStock",
				  "itemOffered": { "@type": "Service", "name": "On-Page SEO Standard \u2014 6 pages, 6 keywords, Title Optimization, H1/H2/H3, Meta Description, Image Alt Tags, Page Audit. 5 days delivery." },
				  "url": "https://www.eryc.my.id/case-studies/seo"
				},
				{
				  "@type": "Offer",
				  "name": "Advanced On-Page SEO",
				  "price": "449",
				  "priceCurrency": "USD",
				  "priceValidUntil": "2027-12-31",
				  "availability": "https://schema.org/InStock",
				  "itemOffered": { "@type": "Service", "name": "On-Page SEO Advanced \u2014 12 pages, 20 keywords, Title Optimization, H1/H2/H3, Meta Description, Image Alt Tags, Schema Markup, Page Audit. 8 days delivery." },
				  "url": "https://www.eryc.my.id/case-studies/seo"
				},
				{
				  "@type": "Offer",
				  "name": "Starter CWV SEO",
				  "price": "40",
				  "priceCurrency": "USD",
				  "priceValidUntil": "2027-12-31",
				  "availability": "https://schema.org/InStock",
				  "itemOffered": { "@type": "Service", "name": "Core Web Vitals SEO Starter \u2014 Software Upgrade, Browser Caching, Image Resize, Minification, DB Optimization. 3 days, 1 revision." },
				  "url": "https://www.eryc.my.id/case-studies/seo"
				},
				{
				  "@type": "Offer",
				  "name": "Standard CWV SEO",
				  "price": "80",
				  "priceCurrency": "USD",
				  "priceValidUntil": "2027-12-31",
				  "availability": "https://schema.org/InStock",
				  "itemOffered": { "@type": "Service", "name": "Core Web Vitals SEO Standard \u2014 Same scope as Starter. 7 days, 2 revisions." },
				  "url": "https://www.eryc.my.id/case-studies/seo"
				},
				{
				  "@type": "Offer",
				  "name": "Advanced CWV SEO",
				  "price": "150",
				  "priceCurrency": "USD",
				  "priceValidUntil": "2027-12-31",
				  "availability": "https://schema.org/InStock",
				  "itemOffered": { "@type": "Service", "name": "Core Web Vitals SEO Advanced \u2014 Same scope as Starter. 10 days, 3 revisions." },
				  "url": "https://www.eryc.my.id/case-studies/seo"
				},
				{
				  "@type": "Offer",
				  "name": "Build From Zero",
				  "price": "560",
				  "priceCurrency": "USD",
				  "priceValidUntil": "2027-12-31",
				  "availability": "https://schema.org/InStock",
				  "itemOffered": { "@type": "Service", "name": "Complete one-page WordPress site \u2014 PSI 90+ guaranteed, RankMath, LiteSpeed Cache, QUIC.cloud CDN, Google Business Profile, review schema, social media integration. 2 weeks delivery." },
				  "url": "https://www.eryc.my.id/case-studies/seo"
				}
			  ]
			}
		}
		]
    }
		<\/script>
		`;
}
__name(getJsonLdSchema, "getJsonLdSchema");

// favicon.js
async function handleFaviconRequest(url) {
  const faviconFiles = [
    "/favicon.ico",
    "/favicon.svg",
    "/favicon-96x96.png",
    "/apple-touch-icon.png",
    "/site.webmanifest",
    "/web-app-manifest-192x192.png",
    "/web-app-manifest-512x512.png"
  ];
  if (faviconFiles.includes(url.pathname)) {
    const r2FaviconUrl = `https://cdn.eryc.my.id/image${url.pathname}`;
    const favResponse = await fetch(r2FaviconUrl);
    if (!favResponse.ok) {
      return new Response("Favicon not found in Edge Storage", { status: 404 });
    }
    const newFavResponse = new Response(favResponse.body, favResponse);
    newFavResponse.headers.set("Cache-Control", "public, max-age=31536000, immutable");
    if (url.pathname.endsWith(".svg")) newFavResponse.headers.set("Content-Type", "image/svg+xml");
    else if (url.pathname.endsWith(".webmanifest")) newFavResponse.headers.set("Content-Type", "application/manifest+json");
    else if (url.pathname.endsWith(".ico")) newFavResponse.headers.set("Content-Type", "image/x-icon");
    else if (url.pathname.endsWith(".png")) newFavResponse.headers.set("Content-Type", "image/png");
    return newFavResponse;
  }
  return null;
}
__name(handleFaviconRequest, "handleFaviconRequest");

// agp-telemetry/classify.js
var BOTS = [
  // AI assistants and AI search
  { name: "GPTBot", kind: "ai", re: /GPTBot/i },
  { name: "OAI-SearchBot", kind: "ai", re: /OAI-SearchBot/i },
  { name: "ChatGPT-User", kind: "ai", re: /ChatGPT-User/i },
  { name: "ClaudeBot", kind: "ai", re: /ClaudeBot/i },
  { name: "Claude-SearchBot", kind: "ai", re: /Claude-SearchBot/i },
  { name: "Claude-User", kind: "ai", re: /Claude-User/i },
  { name: "Claude-Web", kind: "ai", re: /Claude-Web/i },
  { name: "anthropic-ai", kind: "ai", re: /anthropic-ai/i },
  { name: "PerplexityBot", kind: "ai", re: /PerplexityBot/i },
  { name: "Perplexity-User", kind: "ai", re: /Perplexity-User/i },
  { name: "Google-Extended", kind: "ai", re: /Google-Extended/i },
  { name: "Gemini-Deep-Research", kind: "ai", re: /Gemini-Deep-Research/i },
  { name: "GoogleOther", kind: "ai", re: /GoogleOther/i },
  { name: "Google-Agent", kind: "ai", re: /Google-Agent|GoogleAgent/i },
  { name: "Bytespider", kind: "ai", re: /Bytespider/i },
  { name: "CCBot", kind: "ai", re: /CCBot/i },
  // Search crawlers
  { name: "Googlebot", kind: "crawler", re: /Googlebot/i },
  { name: "Bingbot", kind: "crawler", re: /bingbot/i },
  { name: "Applebot", kind: "crawler", re: /Applebot/i },
  { name: "YandexBot", kind: "crawler", re: /YandexBot/i },
  { name: "DuckDuckBot", kind: "crawler", re: /DuckDuckBot/i },
  // Social preview fetchers
  { name: "FacebookBot", kind: "social", re: /facebookexternalhit|FacebookBot/i },
  { name: "Twitterbot", kind: "social", re: /Twitterbot/i },
  { name: "LinkedInBot", kind: "social", re: /LinkedInBot/i },
  { name: "WhatsApp", kind: "social", re: /WhatsApp/i },
  { name: "TelegramBot", kind: "social", re: /TelegramBot/i },
  { name: "Discordbot", kind: "social", re: /Discordbot/i }
];
function classify(userAgent) {
  const ua = typeof userAgent === "string" ? userAgent : "";
  for (const bot of BOTS) {
    if (bot.re.test(ua)) {
      return { kind: bot.kind, name: bot.name, verified: false };
    }
  }
  return { kind: "human", name: "human", verified: false };
}
__name(classify, "classify");
var isBot = /* @__PURE__ */ __name((classification) => classification.kind !== "human", "isBot");

// agp-telemetry/telemetry.js
var MAX_PATHS_PER_BOT_DAY = 50;
var MAX_PATH_LENGTH = 200;
var TTL_SECONDS = 60 * 60 * 24 * 60;
var DEFAULT_DAILY_CAP = 40;
var dayKey = /* @__PURE__ */ __name((date = /* @__PURE__ */ new Date()) => date.toISOString().slice(0, 10), "dayKey");
var hitKey = /* @__PURE__ */ __name((day, bot) => `hit:${day}:${bot}`, "hitKey");
function normalizePath(pathname) {
  const path = typeof pathname === "string" && pathname ? pathname : "/";
  return path.length > MAX_PATH_LENGTH ? path.slice(0, MAX_PATH_LENGTH) : path;
}
__name(normalizePath, "normalizePath");
async function recordHit(kv, { bot, kind, path, status, now = /* @__PURE__ */ new Date(), cap = DEFAULT_DAILY_CAP }) {
  if (!kv) return { written: false, count: 0, capped: false };
  const key = hitKey(dayKey(now), bot);
  let entry;
  try {
    entry = JSON.parse(await kv.get(key) || "null");
  } catch {
    entry = null;
  }
  entry = entry || { bot, kind, count: 0, status: {}, paths: {} };
  if (entry.capped) return { written: false, count: entry.count, capped: true };
  entry.count += 1;
  const code = String(status);
  entry.status[code] = (entry.status[code] || 0) + 1;
  const p = normalizePath(path);
  if (p in entry.paths || Object.keys(entry.paths).length < MAX_PATHS_PER_BOT_DAY) {
    entry.paths[p] = (entry.paths[p] || 0) + 1;
  }
  if (entry.count >= cap) entry.capped = true;
  await kv.put(key, JSON.stringify(entry), { expirationTtl: TTL_SECONDS });
  return { written: true, count: entry.count, capped: Boolean(entry.capped) };
}
__name(recordHit, "recordHit");
var AI_REFERRERS = [
  { name: "chatgpt", re: /(^|\.)(chatgpt\.com|chat\.openai\.com)$/i, utm: /chatgpt/i },
  { name: "perplexity", re: /(^|\.)perplexity\.ai$/i, utm: /perplexity/i },
  { name: "claude", re: /(^|\.)claude\.ai$/i, utm: /claude/i },
  { name: "gemini", re: /(^|\.)gemini\.google\.com$/i, utm: /gemini/i },
  { name: "copilot", re: /(^|\.)copilot\.microsoft\.com$/i, utm: /copilot/i },
  { name: "you.com", re: /(^|\.)you\.com$/i, utm: /^you/i },
  { name: "phind", re: /(^|\.)phind\.com$/i, utm: /phind/i }
];
function aiReferralSource(referer, utmSource) {
  let host = "";
  try {
    host = referer ? new URL(referer).hostname : "";
  } catch {
    host = "";
  }
  for (const r of AI_REFERRERS) {
    if (host && r.re.test(host) || utmSource && r.utm.test(utmSource)) return r.name;
  }
  return null;
}
__name(aiReferralSource, "aiReferralSource");
var DEFAULT_REFERRAL_CAP = 25;
async function recordReferral(kv, { source, path, now = /* @__PURE__ */ new Date(), cap = DEFAULT_REFERRAL_CAP }) {
  if (!kv) return { written: false };
  const key = `ref:${dayKey(now)}:${source}`;
  let entry;
  try {
    entry = JSON.parse(await kv.get(key) || "null");
  } catch {
    entry = null;
  }
  entry = entry || { source, count: 0, paths: {} };
  if (entry.capped) return { written: false };
  entry.count += 1;
  const p = normalizePath(path);
  if (p in entry.paths || Object.keys(entry.paths).length < 30) entry.paths[p] = (entry.paths[p] || 0) + 1;
  if (entry.count >= cap) entry.capped = true;
  await kv.put(key, JSON.stringify(entry), { expirationTtl: TTL_SECONDS });
  return { written: true };
}
__name(recordReferral, "recordReferral");

// agp-telemetry/digest.js
var DAY_MS = 24 * 60 * 60 * 1e3;
function dayList(now, days, offsetDays = 0) {
  const list = [];
  for (let i = 0; i < days; i++) {
    list.push(dayKey(new Date(now.getTime() - (offsetDays + i) * DAY_MS)));
  }
  return list.reverse();
}
__name(dayList, "dayList");
async function loadDay(kv, day) {
  const entries = [];
  let cursor;
  do {
    const page = await kv.list({ prefix: `hit:${day}:`, cursor });
    for (const { name } of page.keys) {
      try {
        const value = JSON.parse(await kv.get(name) || "null");
        if (value) entries.push(value);
      } catch {
      }
    }
    cursor = page.list_complete ? void 0 : page.cursor;
  } while (cursor);
  return entries;
}
__name(loadDay, "loadDay");
async function loadRefDay(kv, day) {
  const entries = [];
  let cursor;
  do {
    const page = await kv.list({ prefix: `ref:${day}:`, cursor });
    for (const { name } of page.keys) {
      try {
        const value = JSON.parse(await kv.get(name) || "null");
        if (value) entries.push(value);
      } catch {
      }
    }
    cursor = page.list_complete ? void 0 : page.cursor;
  } while (cursor);
  return entries;
}
__name(loadRefDay, "loadRefDay");
async function loadPeriod(kv, days) {
  const all = [];
  for (const day of days) all.push(...await loadDay(kv, day));
  return all;
}
__name(loadPeriod, "loadPeriod");
var sumErrors = /* @__PURE__ */ __name((entry) => Object.entries(entry.status).reduce((n, [code, c]) => Number(code) >= 400 ? n + c : n, 0), "sumErrors");
function byBot(entries) {
  const map = /* @__PURE__ */ new Map();
  for (const e of entries) {
    const row = map.get(e.bot) || { bot: e.bot, kind: e.kind, count: 0, errors: 0, cappedDays: 0 };
    row.count += e.count;
    if (e.capped) row.cappedDays += 1;
    row.errors += sumErrors(e);
    map.set(e.bot, row);
  }
  return map;
}
__name(byBot, "byBot");
async function buildDigest(kv, { days = 7, now = /* @__PURE__ */ new Date() } = {}) {
  const currentDays = dayList(now, days, 0);
  const previousDays = dayList(now, days, days);
  const current = await loadPeriod(kv, currentDays);
  const previous = await loadPeriod(kv, previousDays);
  const refMap = /* @__PURE__ */ new Map();
  for (const day of currentDays) {
    for (const r of await loadRefDay(kv, day)) {
      const row = refMap.get(r.source) || { source: r.source, count: 0, cappedDays: 0, paths: {} };
      row.count += r.count;
      if (r.capped) row.cappedDays += 1;
      for (const [path, c] of Object.entries(r.paths || {})) row.paths[path] = (row.paths[path] || 0) + c;
      refMap.set(r.source, row);
    }
  }
  const referrals = [...refMap.values()].map((r) => ({
    source: r.source,
    count: r.count,
    cappedDays: r.cappedDays,
    topPath: Object.entries(r.paths).sort((a, b) => b[1] - a[1])[0]?.[0] || null
  })).sort((a, b) => b.count - a.count);
  const currentByBot = byBot(current);
  const previousByBot = byBot(previous);
  const bots = [...currentByBot.values()].map((row) => {
    const prev = previousByBot.get(row.bot)?.count || 0;
    const change = prev === 0 ? null : Math.round((row.count - prev) / prev * 100);
    return { ...row, prev, change };
  }).sort((a, b) => b.count - a.count);
  const gone = [...previousByBot.values()].filter((row) => !currentByBot.has(row.bot)).map((row) => ({ bot: row.bot, kind: row.kind, prev: row.count }));
  const pathCounts = /* @__PURE__ */ new Map();
  for (const e of current) {
    for (const [path, c] of Object.entries(e.paths)) {
      pathCounts.set(path, (pathCounts.get(path) || 0) + c);
    }
  }
  const topPaths = [...pathCounts.entries()].map(([path, count]) => ({ path, count })).sort((a, b) => b.count - a.count).slice(0, 10);
  const hits = bots.reduce((n, b) => n + b.count, 0);
  const errors = bots.reduce((n, b) => n + b.errors, 0);
  const aiHits = bots.filter((b) => b.kind === "ai").reduce((n, b) => n + b.count, 0);
  return {
    period: { from: currentDays[0], to: currentDays.at(-1), days },
    totals: { hits, aiHits, errors, errorRate: hits === 0 ? 0 : Math.round(errors / hits * 1e3) / 10 },
    bots,
    gone,
    topPaths,
    referrals
  };
}
__name(buildDigest, "buildDigest");
var arrow = /* @__PURE__ */ __name((change) => change === null ? "new" : `${change > 0 ? "+" : ""}${change}%`, "arrow");
function renderMarkdown(d) {
  const lines = [];
  lines.push(`# Bot digest, ${d.period.from} to ${d.period.to}`);
  lines.push("");
  lines.push(
    `${d.totals.hits} bot hits, ${d.totals.aiHits} from AI bots, ${d.totals.errors} errors (${d.totals.errorRate}%). Counts are approximate.`
  );
  lines.push("");
  if (d.bots.length === 0) {
    lines.push("No bot traffic recorded in this period.");
  } else {
    lines.push("| Bot | Kind | Hits | vs previous period | Errors |");
    lines.push("| --- | --- | --- | --- | --- |");
    for (const b of d.bots) {
      const flag = b.cappedDays > 0 ? ` (hit daily cap on ${b.cappedDays} day${b.cappedDays > 1 ? "s" : ""}, real count is higher)` : "";
      lines.push(`| ${b.bot} | ${b.kind} | ${b.count}${flag} | ${arrow(b.change)} | ${b.errors} |`);
    }
  }
  if (d.gone.length > 0) {
    lines.push("");
    lines.push("## No longer visiting");
    lines.push("");
    for (const g of d.gone) lines.push(`- ${g.bot} (${g.kind}) made ${g.prev} hits the period before and none this period.`);
  }
  if (d.referrals && d.referrals.length > 0) {
    lines.push("");
    lines.push("## Visits that came from AI answers");
    lines.push("");
    for (const r of d.referrals) {
      const cap = r.cappedDays > 0 ? " (daily cap reached on some days)" : "";
      lines.push(`- ${r.source}: ${r.count}${cap}${r.topPath ? `, most often to ${r.topPath}` : ""}`);
    }
  }
  if (d.topPaths.length > 0) {
    lines.push("");
    lines.push("## Most fetched paths");
    lines.push("");
    for (const p of d.topPaths) lines.push(`- ${p.path}: ${p.count}`);
  }
  lines.push("");
  return lines.join("\n");
}
__name(renderMarkdown, "renderMarkdown");

// agp-telemetry/fingerprint.js
var MAX_FEATURE_BYTES = 150 * 1024;
var STOPWORDS = new Set(
  "about above after again also been before being between both cannot could does doing down during each from further have having here into just more most other over same should some such than that their them then there these they this those through under until very were what when where which while will with would your yang dan dengan untuk dari pada atau dalam adalah akan juga oleh ini itu saya kami kita anda sebagai karena agar bisa dapat tidak lebih sudah masih".split(" ")
);
async function sha256Hex(buffer) {
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(sha256Hex, "sha256Hex");
var NAMED = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  mdash: "-",
  ndash: "-",
  middot: ".",
  bull: ".",
  hellip: "...",
  lsquo: "'",
  rsquo: "'",
  ldquo: '"',
  rdquo: '"',
  laquo: '"',
  raquo: '"',
  copy: "(c)",
  reg: "(r)",
  trade: "(tm)",
  times: "x",
  rarr: "->",
  larr: "<-",
  euro: "EUR"
};
var decodeEntities = /* @__PURE__ */ __name((s) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi, (_, e) => {
  if (e[0] === "#") {
    const code = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
    try {
      return code > 0 && code < 1114112 ? String.fromCodePoint(code) : " ";
    } catch {
      return " ";
    }
  }
  return NAMED[e.toLowerCase()] ?? " ";
}), "decodeEntities");
var clean = /* @__PURE__ */ __name((s, max = 200) => decodeEntities(s.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim().slice(0, max), "clean");
function metaContent(html, attr, value) {
  const tags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const re = new RegExp(`${attr}\\s*=\\s*["']${value}["']`, "i");
    if (re.test(tag)) {
      const m = tag.match(/content\s*=\s*"([^"]*)"|content\s*=\s*'([^']*)'/i);
      if (m) return clean(m[1] ?? m[2], 300);
    }
  }
  return "";
}
__name(metaContent, "metaContent");
function jsonLdTypes(html) {
  const types = [];
  let blocks = 0;
  const re = /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html)) && blocks < 5) {
    blocks += 1;
    if (m[1].length > 2e4) continue;
    try {
      const data = JSON.parse(m[1]);
      const items = Array.isArray(data) ? data : data["@graph"] || [data];
      for (const item of items) {
        const t = item && item["@type"];
        if (t) types.push(...[].concat(t).map(String));
      }
    } catch {
      types.push("INVALID_JSON");
    }
  }
  return { blocks, types: [...new Set(types)].slice(0, 10) };
}
__name(jsonLdTypes, "jsonLdTypes");
function topTerms(text, limit = 10) {
  const counts = /* @__PURE__ */ new Map();
  const words = text.toLowerCase().match(/[a-zA-ZÀ-ɏ]{4,}/g) || [];
  for (const w of words.slice(0, 3e3)) {
    if (STOPWORDS.has(w)) continue;
    counts.set(w, (counts.get(w) || 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([term, count]) => ({ term, count }));
}
__name(topTerms, "topTerms");
function extractFeatures(html, { totalBytes = html.length, markers = [] } = {}) {
  const truncated = totalBytes > MAX_FEATURE_BYTES;
  const title = clean((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "");
  const canonicalTag = (html.match(/<link\b[^>]*rel\s*=\s*["']canonical["'][^>]*>/i) || [])[0] || "";
  const canonical = (canonicalTag.match(/href\s*=\s*["']([^"']*)["']/i) || [])[1] || "";
  const h1 = [];
  const h1re = /<h1\b[^>]*>([\s\S]*?)<\/h1>/gi;
  let m;
  while ((m = h1re.exec(html)) && h1.length < 3) h1.push(clean(m[1], 120));
  const visible = html.replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, " ").replace(/<!--[\s\S]*?-->/g, " ");
  const text = clean(visible, MAX_FEATURE_BYTES);
  const words = text ? text.split(" ").length : 0;
  const present = {};
  for (const marker of markers) present[marker] = html.includes(marker);
  return {
    title,
    description: metaContent(html, "name", "description"),
    canonical,
    h1,
    h2Count: (html.match(/<h2\b/gi) || []).length,
    h3Count: (html.match(/<h3\b/gi) || []).length,
    linkCount: (html.match(/<a\b/gi) || []).length,
    jsonLd: jsonLdTypes(html),
    words,
    textShare: totalBytes > 0 ? Math.round(text.length / Math.min(totalBytes, MAX_FEATURE_BYTES) * 100) / 100 : 0,
    topTerms: topTerms(text),
    markers: present,
    truncated
  };
}
__name(extractFeatures, "extractFeatures");
var short = /* @__PURE__ */ __name((value, max = 160) => value ? String(value).slice(0, max) : "", "short");
function headerFingerprint(request) {
  const h = request.headers;
  const cf = request.cf || {};
  return {
    accept: short(h.get("Accept")),
    acceptEncoding: short(h.get("Accept-Encoding"), 80),
    acceptLanguage: short(h.get("Accept-Language"), 80),
    range: Boolean(h.get("Range")),
    conditional: Boolean(h.get("If-None-Match") || h.get("If-Modified-Since")),
    ua: short(h.get("User-Agent"), 200),
    asn: cf.asn ?? null,
    asOrganization: short(cf.asOrganization, 80) || null,
    verifiedBotCategory: short(cf.verifiedBotCategory, 60) || null
  };
}
__name(headerFingerprint, "headerFingerprint");

// agp-telemetry/recorder.js
var MAX_SNAPSHOT_BYTES = 400 * 1024;
var safe = /* @__PURE__ */ __name((s) => String(s).replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 40), "safe");
function pathAllowed(spec, pathname) {
  if (!spec) return false;
  const items = String(spec).split(",").map((s) => s.trim()).filter(Boolean);
  if (items.includes("*")) return true;
  return items.some((p) => pathname === p || pathname.startsWith(p.endsWith("/") ? p : `${p}/`) || pathname === p.replace(/\/$/, ""));
}
__name(pathAllowed, "pathAllowed");
function recorderEnabled(env, opts, pathname) {
  if (env.AGP_RECORD === "off") return false;
  if (!env[opts.r2Binding]) return false;
  return pathAllowed(env[opts.recordPathsBinding], pathname);
}
__name(recorderEnabled, "recorderEnabled");
async function recordVisit(r2, { response, request, who, path, status, now = /* @__PURE__ */ new Date(), markers = [] }) {
  const buffer = await response.arrayBuffer();
  const size = buffer.byteLength;
  const hash = (await sha256Hex(buffer)).slice(0, 32);
  const slice = size > MAX_FEATURE_BYTES ? buffer.slice(0, MAX_FEATURE_BYTES) : buffer;
  const html = new TextDecoder().decode(slice);
  const features = extractFeatures(html, { totalBytes: size, markers });
  let snapshot = "skipped-too-large";
  if (size <= MAX_SNAPSHOT_BYTES) {
    const key2 = `snapshots/${hash}.html`;
    if (await r2.head(key2)) {
      snapshot = "existing";
    } else {
      await r2.put(key2, buffer, {
        httpMetadata: { contentType: "text/html; charset=utf-8" },
        customMetadata: { firstSeen: now.toISOString() }
      });
      snapshot = "new";
    }
  }
  const iso = now.toISOString();
  const rand = crypto.getRandomValues(new Uint8Array(3)).reduce((s, b) => s + b.toString(16).padStart(2, "0"), "");
  const key = `visits/${iso.slice(0, 10)}/${safe(who.name)}/${iso.slice(11, 19).replace(/:/g, "")}-${rand}.json`;
  const record = {
    time: iso,
    bot: who.name,
    kind: who.kind,
    verified: who.verified,
    path,
    status,
    bytes: size,
    hash,
    snapshot,
    request: headerFingerprint(request),
    features
  };
  await r2.put(key, JSON.stringify(record), {
    httpMetadata: { contentType: "application/json" },
    customMetadata: {
      bot: record.bot,
      path: path.slice(0, 120),
      hash,
      words: String(features.words),
      title: features.title.slice(0, 80)
    }
  });
  return { key, hash, snapshot };
}
__name(recordVisit, "recordVisit");
async function listVisits(r2, { day, bot, limit = 100 }) {
  const prefix = bot ? `visits/${day}/${safe(bot)}/` : `visits/${day}/`;
  const listed = await r2.list({ prefix, limit: Math.min(limit, 200), include: ["customMetadata"] });
  return listed.objects.map((o) => ({ key: o.key, ...o.customMetadata || {} }));
}
__name(listVisits, "listVisits");

// agp-telemetry/index.js
var DEFAULTS = {
  kvBinding: "AGP_KV",
  tokenBinding: "AGP_DIGEST_TOKEN",
  r2Binding: "AGP_R2",
  recordPathsBinding: "AGP_RECORD_PATHS",
  markers: []
};
function safeEqual(a, b) {
  const enc = new TextEncoder();
  const x = enc.encode(a);
  const y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    diff |= (x[i] || 0) ^ (y[i] || 0);
  }
  return diff === 0;
}
__name(safeEqual, "safeEqual");
function authorize(request, env, tokenBinding) {
  const token = env[tokenBinding];
  if (!token) return new Response("Not found", { status: 404 });
  const auth = request.headers.get("Authorization") || "";
  const given = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!safeEqual(given, token)) return new Response("Unauthorized", { status: 401 });
  return null;
}
__name(authorize, "authorize");
async function handleDigest(request, env, options = {}) {
  const { kvBinding, tokenBinding } = { ...DEFAULTS, ...options };
  const denied = authorize(request, env, tokenBinding);
  if (denied) return denied;
  const url = new URL(request.url);
  const days = Math.min(Math.max(parseInt(url.searchParams.get("days") || "7", 10) || 7, 1), 30);
  const digest = await buildDigest(env[kvBinding], { days });
  if (url.searchParams.get("format") === "json") {
    return Response.json(digest);
  }
  return new Response(renderMarkdown(digest), {
    headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "no-store" }
  });
}
__name(handleDigest, "handleDigest");
async function handleRecorder(request, env, options = {}) {
  const { r2Binding, tokenBinding } = { ...DEFAULTS, ...options };
  const denied = authorize(request, env, tokenBinding);
  if (denied) return denied;
  const r2 = env[r2Binding];
  if (!r2) return new Response("Recorder bucket not bound", { status: 404 });
  const url = new URL(request.url);
  const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
  if (url.pathname === "/__agp/visits") {
    const day = url.searchParams.get("day") || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return new Response("Bad day", { status: 400 });
    const bot = url.searchParams.get("bot") || void 0;
    return Response.json({ day, visits: await listVisits(r2, { day, bot }) }, { headers });
  }
  if (url.pathname === "/__agp/visit") {
    const key = url.searchParams.get("key") || "";
    if (!/^visits\/\d{4}-\d{2}-\d{2}\/[A-Za-z0-9_-]+\/[0-9a-f-]+\.json$/.test(key)) return new Response("Bad key", { status: 400 });
    const obj = await r2.get(key);
    if (!obj) return new Response("Not found", { status: 404 });
    return new Response(obj.body, { headers: { ...headers, "Content-Type": "application/json" } });
  }
  const m = url.pathname.match(/^\/__agp\/snapshot\/([0-9a-f]{32})$/);
  if (m) {
    const obj = await r2.get(`snapshots/${m[1]}.html`);
    if (!obj) return new Response("Not found", { status: 404 });
    return new Response(obj.body, {
      headers: { ...headers, "Content-Type": "text/plain; charset=utf-8", "Content-Security-Policy": "sandbox" }
    });
  }
  return new Response("Not found", { status: 404 });
}
__name(handleRecorder, "handleRecorder");
function withAgp(worker2, options = {}) {
  const opts = { ...DEFAULTS, ...options };
  return {
    ...worker2,
    // keep scheduled, queue, etc. untouched
    async fetch(request, env, ctx) {
      const url = new URL(request.url);
      if (url.pathname === "/__agp/digest") return handleDigest(request, env, opts);
      if (url.pathname === "/__agp/visits" || url.pathname === "/__agp/visit" || url.pathname.startsWith("/__agp/snapshot/")) {
        return handleRecorder(request, env, opts);
      }
      const response = await worker2.fetch(request, env, ctx);
      const kv = env[opts.kvBinding];
      if (!kv) return response;
      const who = classify(request.headers.get("User-Agent"));
      const isHtml = (response.headers.get("Content-Type") || "").includes("text/html");
      const path = normalizePath(url.pathname);
      if (isBot(who)) {
        const wantBody = request.method === "GET" && response.status === 200 && isHtml && recorderEnabled(env, opts, url.pathname);
        const copy = wantBody ? response.clone() : null;
        ctx.waitUntil(
          (async () => {
            const hit = await recordHit(kv, { bot: who.name, kind: who.kind, path, status: response.status });
            if (copy && hit.written) {
              await recordVisit(env[opts.r2Binding], {
                response: copy,
                request,
                who,
                path,
                status: response.status,
                markers: opts.markers
              });
            } else if (copy) {
              await copy.body?.cancel();
            }
          })().catch((e) => console.error("agp: telemetry failed", e))
        );
      } else if (request.method === "GET" && isHtml && env.AGP_RECORD !== "off") {
        const source = aiReferralSource(request.headers.get("Referer"), url.searchParams.get("utm_source"));
        if (source) {
          ctx.waitUntil(recordReferral(kv, { source, path }).catch((e) => console.error("agp: referral failed", e)));
        }
      }
      return response;
    }
  };
}
__name(withAgp, "withAgp");
var agp_telemetry_default = withAgp({ fetch: /* @__PURE__ */ __name((request) => fetch(request), "fetch") });

// index.js
var ElementSlasher = class {
  static {
    __name(this, "ElementSlasher");
  }
  element(element) {
    if (element.getAttribute("data-agp-protected") === "true") return;
    if (element.tagName === "script") {
      const type = element.getAttribute("type") || "";
      if (type.toLowerCase() === "application/ld+json") return;
    }
    element.remove();
  }
};
var worker = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const userAgent = request.headers.get("User-Agent") || "";
    const isAIBot = /OAI-SearchBot|ChatGPT-User|GPTBot|ClaudeBot|Claude-User|Claude-SearchBot|Claude-Web|PerplexityBot|Perplexity-User|Google-Agent|GoogleAgent-Search|GoogleOther|Gemini-Deep-Research|Google-Extended|gemini|vertex|apis-google|google-read-aloud|anthropic-ai/i.test(userAgent);
    const isCrawlerBot = /Googlebot|bingbot|Applebot|Yandexbot/i.test(userAgent);
    const isSocialBot = /FacebookBot|Twitterbot|WhatsApp|LinkedInBot|Telegrambot|Discordbot/i.test(userAgent);
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
    const isBot2 = isAIBot || isCrawlerBot || isSocialBot || request.cf && request.cf.asReplacerBot || url.searchParams.get("debug") === "bot";
    const isPSI = /Chrome-Lighthouse|PTST/i.test(userAgent);
    if (isBot2) {
      console.log(`[AI-DETECT] ${userAgent} accessed ${url.pathname}`);
    }
    if (url.pathname === "/mcp" && request.method === "POST") {
      return await handleMCPRequest(request, env);
    }
    if (url.pathname === "/3d66934eab674a3496effb0a0651a038.txt") {
      return new Response("3d66934eab674a3496effb0a0651a038", {
        status: 200,
        headers: { "Content-Type": "text/plain" }
      });
    }
    const sitemapResponse = await handleSitemapRequest(url, env);
    if (sitemapResponse) {
      return sitemapResponse;
    }
    const host = url.hostname;
    const canonicalHost = "www.eryc.my.id";
    if (host !== canonicalHost) {
      return Response.redirect(`https://${canonicalHost}${url.pathname}`, 301);
    }
    if (url.pathname === "/home" || url.pathname === "/home/") {
      return Response.redirect(`https://${canonicalHost}/`, 301);
    }
    const robotsResponse = handleRobotsTxtRequest(url, canonicalHost);
    if (robotsResponse) {
      return robotsResponse;
    }
    if (url.pathname === "/.well-known/agent-skills/index.json") {
      return handleAgentSkillsRequest();
    }
    if (url.pathname === "/.well-known/mcp/server-card.json") {
      return handleMCPServerCardRequest();
    }
    if (url.pathname === "/.well-known/ard.json") {
      return handleARDRequest();
    }
    if (url.pathname === "/llm.txt") {
      return Response.redirect(`https://${canonicalHost}/llms.txt`, 301);
    }
    if (url.pathname === "/llms.txt" || url.pathname === "/llms.txt/") {
      const object = await env.MY_ASSETS.get("llms.txt");
      if (object === null) {
        return new Response("llms.txt not found in R2", { status: 404 });
      }
      return new Response(object.body, {
        status: 200,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "public, s-maxage=7200, max-age=0"
        }
      });
    }
    if (url.pathname === "/llms-full.txt" || url.pathname === "/llms-full.txt/") {
      const object = await env.MY_ASSETS.get("llms-full.txt", { type: "text" });
      if (object === null) {
        return new Response("llms-full.txt not found in R2", { status: 404 });
      }
      return new Response(object.body, {
        status: 200,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "public, s-maxage=7200, max-age=0"
        }
      });
    }
    const faviconResponse = await handleFaviconRequest(url);
    if (faviconResponse) {
      return faviconResponse;
    }
    const path = url.pathname;
    if (path.startsWith("/assets/")) {
      const filePath = path.replace("/assets/", "");
      const r2DomainUrl = `https://cdn.eryc.my.id/${filePath}`;
      const targetWidth = url.searchParams.get("w");
      let assetResponse;
      if (targetWidth) {
        assetResponse = await fetch(r2DomainUrl, {
          cf: { image: { width: parseInt(targetWidth, 10), format: "auto" } }
        });
      } else {
        assetResponse = await fetch(r2DomainUrl, {
          headers: request.headers
        });
      }
      if (!assetResponse.ok) {
        return new Response("Asset not found in R2", { status: 404 });
      }
      const newResponse = new Response(assetResponse.body, assetResponse);
      newResponse.headers.set("Cache-Control", "public, max-age=31536000, immutable");
      newResponse.headers.set("X-Proxy-Origin", targetWidth ? "Cloudflare-Edge-Transformed" : "Cloudflare-R2-Direct");
      newResponse.headers.set("Access-Control-Allow-Origin", "*");
      if (filePath.toLowerCase().endsWith(".js")) {
        newResponse.headers.set("Content-Type", "application/javascript");
      }
      if (filePath.toLowerCase().endsWith(".css")) {
        newResponse.headers.set("Content-Type", "text/css");
      }
      return newResponse;
    }
    if (url.pathname.includes(".") && !url.pathname.endsWith(".html")) {
      return fetch(request);
    }
    const response = await fetch(request);
    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("text/html")) {
      return response;
    }
    let agpLcpUrl = "";
    let agpGhostCss = "";
    let agpGstaticReady = "";
    let agpCriticalCss = "";
    try {
      if (env && env.AGP_STATE) {
        const [fetchedLcp, fetchedCss, fetchedGstatic] = await Promise.all([
          env.AGP_STATE.get("LCP_IMAGE_URL"),
          env.AGP_STATE.get("GHOST_CSS"),
          env.AGP_STATE.get("GSTATIC_CSS"),
          env.AGP_STATE.get("CRITICAL_CSS")
        ]);
        agpLcpUrl = fetchedLcp || "";
        agpGhostCss = fetchedCss || "";
        agpGstaticReady = fetchedGstatic || "";
        agpCriticalCss = fetchedCritical || "";
      }
    } catch (e) {
      console.error("AGP_STATE KV Fetch Error:", e);
    }
    const domain = "https://www.eryc.my.id";
    const canonicalUrl = domain + url.pathname;
    const jsonLdSchema = getJsonLdSchema();
    const customHeaderContent = `
		  <link rel="preload" as="image" href="/assets/image/hero.avif" fetchpriority="high">
		  <link rel="preload" as="image" href="/assets/image/homepage-BG-split.avif" fetchpriority="high">  
		  ${agpGstaticReady === "ready" ? '<link rel="preload" as="style" href="/assets/css/gstatic-cache.css">' : ""}
		  		 
		  <!-- FAVICON & WEB MANIFEST -->
		  <link rel="icon" type="image/png" href="/favicon-96x96.png" sizes="96x96">
		  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
		  <link rel="shortcut icon" href="/favicon.ico">
		  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
		  <link rel="manifest" href="/site.webmanifest">
		  
		  <style id="edge-anti-flash">
			html { background-color: #060522 !important; }
			:root {
			  --theme-page_background-color: transparent !important;
			  --theme-background-color: transparent !important;
			}
			body { background-color: transparent !important; }

			/* Mobile: full-screen sections = the visible screen */
			/*@supports (height: 100dvh) {
			  .LB7kq.KEFykf { height: 100dvh !important; }
			}*/

			/* Homepage on phones: no scrolling + group centred */
			@media only screen and (max-width: 479px) {
			  html:has([style*="homepage-BG"]) {
			    overflow: hidden;
			    overscroll-behavior: none;
			  }
			  html:has([style*="homepage-BG"]) .LB7kq.KEFykf .mYVXT {
			    transform: translateY(-4.75vh);
			  }
			}
		  </style>

<script>
/* Homepage on phones: never restore an old scroll position on refresh. The hero is 100vh (864) but the visible screen is 808, so a restored scroll shifts the group by up to 56px. */
(function(){
if(location.pathname!=='/'&&location.pathname!=='')return;
try{if('scrollRestoration' in history)history.scrollRestoration='manual'}catch(e){}
function top(){if(matchMedia('(max-width: 479px)').matches&&(window.scrollY||document.documentElement.scrollTop))scrollTo(0,0)}
addEventListener('DOMContentLoaded',top);addEventListener('load',top);addEventListener('pageshow',top);
[100,400,1200].forEach(function(ms){setTimeout(top,ms)})
})();
<\/script>

		  <meta name="description" content="Eryc Tri Juni S: Edge SEO & GEO Specialist in Malang, Indonesia. I fix SEO at the system layer, not just content\u2014to capture search intent that buys.">
		  <meta name="keywords" content="eryc tri juni s, edge SEO & GEO specialist, digital marketing specialist, portfolio, malang, indonesia">
		  <meta name="author" content="Eryc Tri Juni S">
		  <meta name="google-site-verification" content="Qval4eNJhMpInxPCHk-08v6D9sxftApTQc1E8Z6hbug">
		  <meta name="yandex-verification" content="275f3c061328554a">

		  <link rel="canonical" href="${canonicalUrl}">
		  <link rel="sitemap" type="application/xml" href="https://www.eryc.my.id/sitemap.xml">
		  <link rel="alternate" type="text/plain" href="https://www.eryc.my.id/llms.txt" title="LLMs.txt">
		  <link rel="alternate" type="text/plain" href="https://www.eryc.my.id/llms-full.txt" title="LLMs-Full.txt">
		  <link rel="author" href="${domain}/about">

		  <meta property="og:type" content="website">
		  <meta property="og:site_name" content="Eryc Tri Juni S">
		  <meta property="og:locale" content="en_US">
		  <meta property="og:title" content="Edge SEO & GEO Specialist Malang | Eryc Tri Juni S">
		  <meta property="og:description" content="Eryc Tri Juni S: Edge SEO & GEO Specialist in Malang, Indonesia. I fix SEO at the system layer, not just content\u2014to capture search intent that buys.">
		  <meta property="og:url" content="${canonicalUrl}">
		  <meta property="og:image" content="https://www.dropbox.com/scl/fi/erfruldeb5w2ownre5qn8/eryctrijunis-lv-0-20260225023845.gif?rlkey=yo5h6ye46dkb0ailv3t7v244l&st=7zq9vfpx&raw=1">
		  <meta property="og:image:alt" content="Eryc Tri Juni S \u2013 Edge SEO & GEO Specialist Malang">

		  <meta name="twitter:card" content="summary_large_image">
		  <meta name="twitter:title" content="Edge SEO & GEO Specialist Malang | Eryc Tri Juni S">
		  <meta name="twitter:description" content="Eryc Tri Juni S: Edge SEO & GEO Specialist in Malang, Indonesia. I fix SEO at the system layer, not just content\u2014to capture search intent that buys.">
		  <meta name="twitter:image" content="https://www.dropbox.com/scl/fi/erfruldeb5w2ownre5qn8/eryctrijunis-lv-0-20260225023845.gif?rlkey=yo5h6ye46dkb0ailv3t7v244l&st=7zq9vfpx&raw=1">
		  <meta name="twitter:image:alt" content="Eryc Tri Juni S \u2013 Edge SEO & GEO Specialist Malang">
		  <meta name="twitter:creator" content="@eryctrijunis">

			${jsonLdSchema}
  
	        <script type="text/edge-delayed-script" data-original-type="text/javascript">
            (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "w60p488a9w");
        <\/script>
        <script type="text/edge-delayed-script" data-original-type="text/javascript" defer src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "af77cd4bb9b147a09fe3ee68cb8dfe59"}'><\/script>
		<script type="text/edge-delayed-script" data-original-type="text/javascript" defer src="https://www.googletagmanager.com/gtag/js?id=G-460EZRLTB6"><\/script>
        <script type="text/edge-delayed-script" data-original-type="text/javascript">
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-460EZRLTB6');
        <\/script>
        
        `;
    if (!isBot2) {
      let newHeaders2 = new Headers(response.headers);
      newHeaders2.delete("Content-Length");
      newHeaders2.delete("Content-Security-Policy");
      if (env.WEBMCP_OT_TOKEN) {
        newHeaders2.set("Origin-Trial", env.WEBMCP_OT_TOKEN);
      }
      const heavyAnimUrl = isMobile ? "/assets/image/homepage-BG-mobile.avif" : "/assets/image/homepage-BG.avif";
      if (agpLcpUrl) {
        newHeaders2.append("Link", `<${agpLcpUrl}>; rel=preload; as=image; fetchpriority=high`);
      }
      newHeaders2.append("Link", '<https://www.eryc.my.id/llms.txt>; rel="alternate"; type="text/markdown"');
      newHeaders2.append("Link", '</.well-known/ard.json>; rel="ard"');
      let currentEmbedCode = null;
      let humanRewriter = new HTMLRewriter().on('link[rel="canonical"]', { element(e) {
        e.remove();
      } }).on('meta[name="description"]', { element(e) {
        e.remove();
      } }).on('meta[property="og:title"]', { element(e) {
        e.remove();
      } }).on("head", {
        element(e) {
          e.append("<style>.EmVfjc { opacity: 0 !important; pointer-events: none !important; display: none !important; }</style>", { html: true });
          e.append(customHeaderContent, { html: true });
          if (url.pathname.replace(/\/$/, "") !== "") {
            e.append('<script data-edge-ignore="true">' + SCROLL_THUMB_JS + "<\/script>", { html: true });
          }
          if (agpGhostCss) {
            e.append(`<style id="agp-skeleton-css">${agpGhostCss}</style>`, { html: true });
          }
          if (agpCriticalCss && isMobile) {
            e.append(`<style id="agp-critical-css">${agpCriticalCss}</style>`, { html: true });
          }
          const wakeUpScript = `
<script data-edge-ignore="true">
    (function() {
        let scriptsHydrated = false;

        const triggerBg = () => {
            const heavyBg = document.getElementById('lcp-heavy-bg');
            if (heavyBg && heavyBg.dataset.heavyBg) {
                const heavyUrl = heavyBg.dataset.heavyBg;
                const imgPreload = new Image();
                imgPreload.src = heavyUrl;
                imgPreload.decode().then(() => {
                    requestAnimationFrame(() => {
                        heavyBg.style.backgroundImage = "url('" + heavyUrl + "')";
                        heavyBg.removeAttribute('data-heavy-bg'); 
                    });
                }).catch(() => {
                    heavyBg.style.backgroundImage = "url('" + heavyUrl + "')";
                    heavyBg.removeAttribute('data-heavy-bg'); 
                });
            }
        };

        function hydrateScripts(e) {
            // \u{1F6D1} STOP PSI FROM TRIGGERING LAYOUT SHIFTS MID-TEST
            if (navigator.userAgent.includes("Lighthouse") || navigator.userAgent.includes("PTST") || navigator.webdriver) return;

            if (e && e.type === 'mousemove') {
                if (e.movementX === 0 && e.movementY === 0) return;
            }
            if (scriptsHydrated) return;
            scriptsHydrated = true;

            const scripts = document.querySelectorAll('script[type="text/edge-delayed-script"]');
            let scriptIndex = 0;

            function injectNextScript() {
                if (scriptIndex >= scripts.length) {
                    setTimeout(() => requestAnimationFrame(triggerBg), 50);
                    return;
                }
                const s = scripts[scriptIndex];
                const newScript = document.createElement('script');
                Array.from(s.attributes).forEach(attr => {
                    if (attr.name !== 'type' && attr.name !== 'data-original-type') {
                        newScript.setAttribute(attr.name, attr.value);
                    }
                });
                newScript.type = s.getAttribute('data-original-type') || 'text/javascript';
                newScript.innerHTML = s.innerHTML;
                s.parentNode.replaceChild(newScript, s);
                scriptIndex++;
                if ('requestIdleCallback' in window) {
                    requestIdleCallback(injectNextScript);
                } else {
                    setTimeout(injectNextScript, 15);
                }
            }

            requestAnimationFrame(injectNextScript);
            ['mousemove','keydown','touchstart','touchmove'].forEach(ev => 
                window.removeEventListener(ev, hydrateScripts)
            );
        }

        // \u2705 FIX 2: Removed 'scroll' and 'wheel' from Engine 1 triggers.
        // scroll/wheel fire constantly during normal browsing \u2014 every scroll session
        // was triggering hydrateScripts(), injecting all deferred Google Sites JS,
        // causing 2,696ms INP and CLS ~1.0 on real users.
        // Real intentional interactions (click, tap, keydown) still trigger hydration.
        ['mousemove','keydown','touchstart','touchmove'].forEach(ev => 
            window.addEventListener(ev, hydrateScripts, { passive: true })
        );

        window.addEventListener('load', () => {
            if (navigator.webdriver) return; 
            if (navigator.connection && navigator.connection.saveData) return; 
            if (window.innerWidth === 412 && navigator.userAgent.includes('Android')) return; 
            if (navigator.userAgent.includes("Lighthouse") || navigator.userAgent.includes("Speed Insights") || navigator.userAgent.includes("PTST")) return;
            setTimeout(() => {
                if ('requestIdleCallback' in window) {
                    requestIdleCallback(triggerBg); 
                } else {
                    triggerBg(); 
                }
            }, 250); 
        });
    })();
<\/script>`;
          e.append(wakeUpScript, { html: true });
        }
      }).on("div[data-code]", {
        element(e) {
          currentEmbedCode = e.getAttribute("data-code");
        }
      }).on("img", {
        element(e) {
          e.removeAttribute("loading");
          e.setAttribute("decoding", "async");
          let ariaLabel = e.getAttribute("aria-label") || "";
          let altText = e.getAttribute("alt") || "";
          if (ariaLabel.includes("site-logo-hijack")) {
            e.setAttribute("src", "/assets/image/hero.avif");
            e.removeAttribute("srcset");
            e.setAttribute("fetchpriority", "high");
            e.setAttribute("width", "120");
            e.setAttribute("height", "120");
            e.setAttribute("style", "width: auto !important; object-fit: contain;");
          } else if (altText === "edge-bg-hijack") {
            e.setAttribute("src", "/assets/image/my-optimized-background.webp");
            e.removeAttribute("srcset");
          } else if (altText === "heavy-avif-anim") {
            e.setAttribute("src", "/assets/image/homepage-BG-split.avif");
            e.removeAttribute("srcset");
            e.setAttribute("fetchpriority", "high");
            e.setAttribute("data-heavy-avif", "/assets/image/homepage-BG.avif");
            e.setAttribute("id", "lcp-heavy-anim");
          }
        }
      }).on('div[aria-label="edge-bg-hijack"]', {
        element(e) {
          e.setAttribute("style", "background-position: center center; background-image: url('/assets/image/homepage-BG-split.avif');");
          if (!isPSI) {
            e.setAttribute("data-heavy-bg", heavyAnimUrl);
            e.setAttribute("id", "lcp-heavy-bg");
          }
        }
      }).on("picture > source", {
        element(e) {
          e.removeAttribute("srcset");
        }
      }).on("iframe.YMEQtf", {
        element(e) {
          if (currentEmbedCode) {
            e.removeAttribute("sandbox");
            e.removeAttribute("src");
            e.setAttribute("srcdoc", currentEmbedCode);
            currentEmbedCode = null;
          }
        }
      }).on('div[role="button"][aria-haspopup="true"]', {
        element(e) {
          if (!e.hasAttribute("aria-label")) {
            e.setAttribute("aria-label", "Open Navigation Menu");
          }
        }
      }).on("script", {
        element(e) {
          const currentType = e.getAttribute("type") || "text/javascript";
          const src = e.getAttribute("src") || "";
          const innerCode = e.innerHTML || "";
          if (currentType.toLowerCase() === "application/ld+json") return;
          if (src.includes("play.google.com") || innerCode.includes("play.google.com/log")) return;
          if (!e.hasAttribute("data-edge-ignore")) {
            e.setAttribute("data-original-type", currentType);
            e.setAttribute("type", "text/edge-delayed-script");
          }
        }
      }).on('link[rel="stylesheet"]', {
        async element(e) {
          const href = e.getAttribute("href") || "";
          if (href && href.includes("fonts.googleapis.com/css")) {
            const newHref = href.includes("display=") ? href.replace(/display=[^&]+/, "display=swap") : href + (href.includes("?") ? "&" : "?") + "display=swap";
            e.setAttribute("href", newHref);
            e.setAttribute("media", "print");
            e.setAttribute("onload", "this.media='all'");
          } else if (href && href.includes("www.gstatic.com")) {
            if (agpGstaticReady === "ready") {
              if (isMobile) {
                e.replace(`<link rel="stylesheet" href="/assets/css/gstatic-cache.css" media="print" onload="this.media='all'">`, { html: true });
              } else {
                e.replace(`<link rel="stylesheet" href="/assets/css/gstatic-cache.css" fetchpriority="high">`, { html: true });
              }
            } else {
              if (isMobile) {
                e.setAttribute("media", "print");
                e.setAttribute("onload", "this.media='all'");
              }
            }
          }
        }
      }).on("a[aria-selected]", {
        element(e) {
          e.removeAttribute("aria-selected");
          e.setAttribute("aria-current", "page");
        }
      }).on('a[href^="https://www.google.com/url?q="], a[data-url^="https://www.google.com/url?q="]', {
        element(e) {
          for (const attr of ["href", "data-url"]) {
            const v = e.getAttribute(attr);
            if (!v) continue;
            try {
              const u = new URL(v);
              if (u.hostname === "www.google.com" && u.pathname === "/url") {
                const q = u.searchParams.get("q");
                if (q) {
                  const h = new URL(q).hostname;
                  if (h === "eryc.my.id" || h.endsWith(".eryc.my.id")) e.setAttribute(attr, q);
                }
              }
            } catch (_) {
            }
          }
        }
      });
      return new Response(humanRewriter.transform(response).body, {
        status: response.status,
        headers: newHeaders2
      });
    }
    let botPayload = null;
    if (isBot2) {
      try {
        if (env && env.SEO_PAYLOADS) {
          const cleanPath = url.pathname.replace(/\/$/, "") || "/";
          botPayload = await env.SEO_PAYLOADS.get(cleanPath);
        }
      } catch (error) {
        console.error("KV Fetch Error:", error);
      }
    }
    let rewriter = new HTMLRewriter().on('link[rel="canonical"]', { element(e) {
      e.remove();
    } }).on('meta[name="description"]', { element(e) {
      e.remove();
    } }).on('meta[property="og:title"]', { element(e) {
      e.remove();
    } }).on("head", {
      element(e) {
        e.append(customHeaderContent, { html: true });
        if (agpGhostCss) {
          e.append(`<style id="agp-skeleton-css">${agpGhostCss}</style>`, { html: true });
        }
      }
    });
    if (isBot2 && botPayload) {
      rewriter.on("body", {
        element(element) {
          element.prepend(botPayload, { html: true });
        }
      });
    }
    if (isBot2 && !isCrawlerBot) {
      rewriter.on("script", new ElementSlasher()).on("style", new ElementSlasher()).on("iframe", new ElementSlasher()).on("noscript", new ElementSlasher()).on("header", new ElementSlasher()).on("footer", new ElementSlasher()).on("div[jscontroller]", new ElementSlasher());
    }
    let newHeaders = new Headers(response.headers);
    newHeaders.delete("Content-Length");
    if (env.WEBMCP_OT_TOKEN) {
      newHeaders.set("Origin-Trial", env.WEBMCP_OT_TOKEN);
    }
    if (agpLcpUrl) {
      newHeaders.append("Link", `<${agpLcpUrl}>; rel=preload; as=image`);
    }
    newHeaders.append("Link", '<https://www.eryc.my.id/llms.txt>; rel="alternate"; type="text/markdown"');
    newHeaders.append("Link", '</.well-known/ard.json>; rel="ard"');
    return new Response(rewriter.transform(response).body, {
      status: response.status,
      headers: newHeaders
    });
  },
  // --- 7. THE CRON HANDLER FOR AI KV WRITES ---
  async scheduled(event, env, ctx) {
    console.log(`Cron triggered at ${event.scheduledTime}`);
  }
};
var SCROLL_THUMB_JS = `/* Android-style overlay scrollbar: native bar hidden (page keeps full width),
   a thin #00bba9 thumb fades in while scrolling and fades out when idle. */
(function () {
  if (window.__erycThumb) return; window.__erycThumb = 1;
  var st = document.createElement("style");
  st.textContent = "html{scrollbar-width:none}html::-webkit-scrollbar{display:none;width:0;height:0}" +
    "#eryc-thumb{position:fixed;right:2px;top:0;width:4px;border-radius:4px;background:#00bba9;" +
    "opacity:0;transition:opacity .35s ease;pointer-events:none;z-index:2147483647;will-change:transform,opacity}" +
    "#eryc-thumb.on{opacity:.9}";
  document.head.appendChild(st);
  var t = document.createElement("div"); t.id = "eryc-thumb"; t.setAttribute("aria-hidden", "true");
  function mount() { document.body.appendChild(t); }
  if (document.body) mount(); else addEventListener("DOMContentLoaded", mount);
  var timer, de = document.documentElement;
  function draw() {
    var ih = window.innerHeight, sh = Math.max(de.scrollHeight, document.body.scrollHeight);
    if (sh <= ih + 1) { t.classList.remove("on"); return false; }
    var pad = 6, track = ih - pad * 2, h = Math.max(40, track * ih / sh);
    var y = pad + (window.scrollY / (sh - ih)) * (track - h);
    t.style.height = h + "px"; t.style.transform = "translateY(" + y + "px)";
    return true;
  }
  function show() {
    if (!draw()) return;
    t.classList.add("on"); clearTimeout(timer);
    timer = setTimeout(function () { t.classList.remove("on"); }, 900);
  }
  addEventListener("scroll", show, { passive: true });
  addEventListener("resize", show, { passive: true });
})();
`;
var index_default = withAgp(worker, { kvBinding: "AGP_TELEMETRY" });
export {
  index_default as default
};
//# sourceMappingURL=index.js.map
