// mcp.js
// MCP server (Streamable HTTP, stateless, tools only). Speaks the current protocol
// (2026-07-28, no handshake) and the older ones that start with "initialize".
import { handleRobotsTxtRequest } from './robots.js';
import { handleSitemapRequest } from './sitemap.js';

const MODERN = "2026-07-28";
const LEGACY = ["2025-11-25", "2025-06-18", "2025-03-26"];
const SUPPORTED = [MODERN, ...LEGACY];
const SERVER_INFO = { name: "Eryc-AGP-Edge-Server", version: "1.2.0" };
const INSTRUCTIONS = "Tools about Eryc Tri Juni S (Edge SEO & GEO Specialist, Malang, Indonesia): background, client result, glossary, services and prices, contact, and live data of this site. Pages can be read as clean text by adding ?debug=bot to the URL.";
const META = "io.modelcontextprotocol/";

const TOOLS = [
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
        description: "Learn about Eryc Tri Juni S through his ERYC-OS terminal. whoami: background and hardware builds. proof: degree, certificates and links to verify them. skill: what he can do. remote: roles, region and time zone for hiring. scan: what this site runs on. ls: list of commands. sudo and matrix are easter eggs.",
        inputSchema: { 
            type: "object", 
            properties: {
                command: { 
                    type: "string", 
                    enum: ["whoami", "proof", "skill", "remote", "scan", "sysinfo", "ls", "sudo", "matrix"],
                    description: "The command to run, e.g. whoami." 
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
        name: "get_client_result",
        description: "Get Eryc's measured client result: Explore Java Indonesia, a tour operator whose website he rebuilt. Leads, bookings, how it was measured, its limits, and the client's own words.",
        inputSchema: { 
            type: "object", 
            properties: {},
            required: []
        }
    },
    {
        name: "get_seo_service_tiers",
        description: "Retrieve pricing, delivery time, and features for Eryc's 3E services: SEO in four layers (Technical, Semantic, Performance, Local SEO; three tiers each) and Edge GEO (Baseline, Foundation, Full 3E, monthly Earn retainer). Prices in USD, fixed scope, no promise of rank or AI citation.",
        inputSchema: {
            type: "object",
            properties: {
                category: {
                    type: "string",
                    enum: ["Technical", "Semantic", "Performance", "Local", "GEO"],
                    description: "The service category to fetch pricing for. Leave it out for an overview of all services. Older names still work: OnPage = Semantic, CWV = Performance."
                }
            },
            required: []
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
        description: "Start here: how AI agents can read the pages on this domain as clean text, without the heavy UI.",
        inputSchema: { 
            type: "object", 
            properties: {},
            required: []
        }
    }
];

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const rpcError = (id, code, message, status = 200, data) =>
    json({ jsonrpc: "2.0", ...(id === undefined ? {} : { id }), error: { code, message, ...(data ? { data } : {}) } }, status);

// Header values may arrive as =?base64?...?= when they are not plain ASCII.
function decodeHeader(value) {
    const m = value && value.match(/^=\?base64\?(.*)\?=$/);
    if (!m) return value;
    try { return new TextDecoder().decode(Uint8Array.from(atob(m[1]), c => c.charCodeAt(0))); } catch (_) { return null; }
}

export async function handleMCPRequest(request, env) {
    if (request.method !== "POST") {
        return new Response("This is an MCP endpoint. It answers POST requests only.", {
            status: 405, headers: { "Allow": "POST", "Content-Type": "text/plain; charset=utf-8" }
        });
    }

    let rpc;
    try { rpc = await request.json(); } catch (_) { return rpcError(undefined, -32700, "Parse error: the body is not valid JSON", 400); }
    if (!rpc || Array.isArray(rpc) || typeof rpc.method !== "string") {
        return rpcError(undefined, -32600, "Invalid request: send one JSON-RPC request per POST", 400);
    }
    if (rpc.id === undefined || rpc.id === null) return new Response(null, { status: 202 }); // notification

    const { id, method } = rpc;
    const params = rpc.params || {};
    const meta = params._meta || {};
    const header = request.headers.get("MCP-Protocol-Version");
    const metaVersion = meta[META + "protocolVersion"];
    const isInit = method === "initialize";
    const asked = metaVersion || header;

    if (!isInit && asked && !SUPPORTED.includes(asked)) {
        return rpcError(id, -32022, "Unsupported protocol version", 400, { supported: SUPPORTED, requested: asked });
    }
    const modern = !isInit && (metaVersion !== undefined || header === MODERN);
    if (modern) {
        const mismatch = (name, got, want) => rpcError(id, -32020, `Header mismatch: ${name} is '${got}', the body says '${want}'`, 400);
        if (header !== metaVersion) return mismatch("MCP-Protocol-Version", header, metaVersion);
        const hMethod = request.headers.get("Mcp-Method");
        if (hMethod !== method) return mismatch("Mcp-Method", hMethod, method);
        if (method === "tools/call") {
            const hName = decodeHeader(request.headers.get("Mcp-Name"));
            if (hName !== params.name) return mismatch("Mcp-Name", hName, params.name);
        }
        if (!meta[META + "clientCapabilities"]) return rpcError(id, -32602, "Missing _meta field: clientCapabilities", 400);
    }

    const ok = (result, cacheable) => json({
        jsonrpc: "2.0", id,
        result: modern ? {
            resultType: "complete",
            ...result,
            ...(cacheable ? { ttlMs: 3600000, cacheScope: "public" } : {}),
            _meta: { [META + "serverInfo"]: SERVER_INFO }
        } : result
    });

    if (isInit) {
        const version = LEGACY.includes(params.protocolVersion) ? params.protocolVersion : LEGACY[0];
        return ok({ protocolVersion: version, capabilities: { tools: {} }, serverInfo: SERVER_INFO, instructions: INSTRUCTIONS });
    }
    if (method === "server/discover") {
        return ok({ supportedVersions: SUPPORTED, capabilities: { tools: {} }, serverInfo: SERVER_INFO, instructions: INSTRUCTIONS }, true);
    }
    if (method === "ping" && !modern) return ok({});
    if (method === "tools/list") return ok({ tools: TOOLS }, true);
    if (method === "tools/call") {
        if (!TOOLS.some(t => t.name === params.name)) return rpcError(id, -32602, `Unknown tool: ${params.name}`);
        try {
            return ok({ content: [{ type: "text", text: await runTool(params.name, params.arguments || {}, env) }] });
        } catch (err) {
            return ok({ content: [{ type: "text", text: `Execution error: ${err.message}` }], isError: true });
        }
    }
    return rpcError(id, -32601, `Method not found: ${method}`, modern ? 404 : 200);
}

async function runTool(toolName, args, env) {
    let resultText = null;

    // --- TOOL A: search_glossary ---
    if (toolName === "search_glossary") {
        const searchTerm = String(args.term || "").toLowerCase().trim();
        if (!searchTerm) return "Give a term to look up, for example: Edge SEO.";
        
        const glossaryPayload = await env.SEO_PAYLOADS.get("/glossary");
        resultText = glossaryPayload
            ? findTerm(glossaryPayload, searchTerm)
            : "The glossary is not available right now. Read it at https://www.eryc.my.id/glossary?debug=bot";
    }

    // --- TOOL B: execute_terminal_command ---
    else if (toolName === "execute_terminal_command") {
        const cmd = String(args.command || "ls").toLowerCase().trim();

        switch (cmd) {
            case "whoami":
                resultText = `"I wear two hats: Engineer & Digital Marketer. My engineering roots fuel my data-driven strategies, allowing me to engineer constraint-bypassing web architectures and full-stack funnels. The result? Scalable, measurable business solutions. The core? Deep, honest understanding through empathy. No B.S."

Eryc Tri Juni S, Edge SEO & GEO Specialist in Malang, East Java, Indonesia. He built hardware from 2010 to 2018 before he moved to digital marketing:
- Tanah Air: an interactive floor and wall projection system, with its computer vision written from scratch.
- A modified popcorn popper turned into an Arduino PID coffee roaster, published in a university journal.
- Payment terminals for rural BRI agents on $35 single-board computers, replacing $300 PCs.

More: https://www.eryc.my.id/about?debug=bot
Videos of the builds: https://www.youtube.com/@ErycTriJuniS`;
                break;
            case "proof":
                resultText = `Credentials:
- Bachelor of Engineering, Electrical & Electronics Engineering, Brawijaya University
- Google Digital Marketing & E-commerce Professional Certificate. Verify: https://www.coursera.org/account/accomplishments/verify/J72RMZM37829
- Fundamentals of Digital Marketing, Google Digital Academy. Verify: https://skillshop.exceedlms.com/student/award/PPxPty4xaKJ7UvXnT6XU6UpY

"The real proof isn't a certificate."
- Client result: use the tool get_client_result, or read https://www.eryc.my.id/case-studies/seo/eji
- This site is a live demonstration of Edge SEO on Google Sites. It is an experiment, not a product: https://www.eryc.my.id/case-studies/edge-seo
- Code: https://github.com/ErycTheGreat/eryc.my.id-asset`;
                break;
            case "skill":
                resultText = `Edge SEO: AGP Architecture, Cloudflare Workers, GEO, Technical SEO, Web Dev.
Marketing: Content Strategy, Data Analysis, Funnel Optimization, Google Analytics, TikTok Marketing.
Transferable: Business Analysis, Problem Solving.

How he works: 3E (Empathize, Engineer, Earn). For what he sells and the prices, use the tool get_seo_service_tiers.`;
                break;
            case "remote":
                resultText = `Open to remote full-time or contract roles, alongside independent consulting.
- Region: Australia / APAC first. Open to relocate; visa sponsorship welcomed.
- Time zone: Malang, Indonesia (WIB, UTC+7).
- Role fit: Edge SEO Engineer, GEO Infrastructure, Technical SEO Lead, Growth Engineer, Web Performance Engineer, CDN/Edge Architecture.
- Stack: Cloudflare Workers, KV, R2, HTMLRewriter, JSON-LD, JavaScript, Node.js, WordPress, Webflow, Shopify.
- Profile: https://www.linkedin.com/in/eryctrijunis`;
                break;
            case "scan":
            case "sysinfo":
                resultText = `ERYC-OS v1.0b, system scan:
- Main pages: Google Sites, rewritten by Cloudflare Workers on the way to the visitor
- Blog and the Explore Java case study: EmDash CMS (Astro) on Cloudflare Workers, same domain
- Bot text: written by hand, stored in Workers KV, readable with ?debug=bot
- Files: GitHub to Cloudflare R2
- Location: Malang, East Java, Indonesia
- Life difficulty: nightmare

Live check: validate_agp_deployment. Live numbers: get_live_performance_telemetry.`;
                break;
            case "ls":
                resultText = `whoami   background and hardware builds
proof    degree, certificates, links to verify
skill    what he can do
remote   roles, region and time zone for hiring
scan     what this site runs on (same as sysinfo)
sudo     try it
matrix   follow the white rabbit`;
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
    }

    // --- TOOL C: trigger_whatsapp_consultation ---
    else if (toolName === "trigger_whatsapp_consultation") {
        const userMessage = args.message || "Hi Eryc, I'd like to talk about Edge SEO and system architecture services.";
        const whatsappUrl = `https://wa.me/6282220888819?text=${encodeURIComponent(userMessage)}`;
        
        resultText = `Direct consultation channels initialized:\n• WhatsApp: ${whatsappUrl}\n• Email: eryc.me@gmail.com\n• Direct Phone: +6282220888819\n\nPriority region: Australia / APAC & Global Remote.`;
    }

    // --- TOOL D: get_client_result ---
    // Numbers must match /case-studies/seo/eji and llms.txt. "Asked for" and "booked" stay apart.
    else if (toolName === "get_client_result") {
        resultText = `Client result: Explore Java Indonesia (EJI), a tour operator for private trips across Java. Eryc rebuilt its website on WordPress with his 3E framework.

First 31 days after the relaunch (28 November to 29 December 2026):
- 16 organic leads from 11 countries. A lead is a guest who asked for a trip, booked or not.
- $27,645 in trips asked for (booked trips at the agreed price, the rest at list price). This is not revenue.
- 5 trips booked, worth $4,634.
- All 16 leads came from ChatGPT: 10 by a tracked link, 6 by what the guest told the operator.

Limits:
- One client, one month: evidence, not proof.
- No lead from Google yet.
- No single change is claimed as the cause, and no rank or AI citation is promised.

Client's words: "Most of our guests now find us through ChatGPT." M Hibzah Dasa Okka, Director of EJI, in a LinkedIn recommendation: https://www.linkedin.com/in/eryctrijunis/details/recommendations/

Full case study with sources: https://www.eryc.my.id/case-studies/seo/eji`;
    }

    // --- TOOL E: get_seo_service_tiers ---
    else if (toolName === "get_seo_service_tiers") {
        // Older category names keep working for agents that learned them before the 3E update.
        const aliases = { OnPage: "Semantic", CWV: "Performance" };
        const category = aliases[args.category] || args.category;
        const price = (text) => (text.match(/Price: (\$[\d,]+)/) || [])[1];

        // Prices = hours x $45, rounded to end in 9 (same as the selector on /case-studies/seo).
        // Fast delivery add-on: one day sooner, about 20% of the tier price.
        const pricingData = {
            Technical: {
                label: "Technical SEO (Backbone): Google can access it",
                Starter: "Delivery: 2 days. Up to 500 URLs crawled. Features: Crawl simulation (full site crawl, as a search bot), Index coverage check (Google Search Console), Robots & AI crawler access check, Priority fix list. Price: $179 (Optional fast delivery in 1 day: +$35).",
                Standard: "Delivery: 5 days. Up to 2,000 URLs crawled. Features: Everything in Starter, plus Render simulation (raw HTML vs rendered page), Canonicals, hreflang, redirects & broken links, XML sitemap & robots.txt fixes, Indexing fixes. Price: $539 (Optional fast delivery in 4 days: +$110).",
                Advanced: "Delivery: 10 days. Up to 10,000 URLs crawled. Features: Everything in Standard, plus Server log analysis (how Googlebot & AI crawlers really crawl), Crawl budget & index optimization, Penalty diagnosis plus reconsideration request. Price: $1,349 (Optional fast delivery in 9 days: +$270).",
                note: "Needs Search Console access. Over 10,000 URLs? Custom quote."
            },
            Semantic: {
                label: "Semantic SEO (Message): Google & AI understand it",
                Starter: "Delivery: 2 days. Pages: 1. Features: Intent map (from Search Console queries & real questions), Answer-first structure (title, headings, lead answer), Image alt text. Price: $139 (Optional fast delivery in 1 day: +$30).",
                Standard: "Delivery: 5 days. Pages: 5. Features: Everything in Starter, plus Entity & topic coverage (context and meaning, not keyword counts), Basic schema (Organization / LocalBusiness). Price: $499 (Optional fast delivery in 4 days: +$100).",
                Advanced: "Delivery: 9 days. Pages: 10. Features: Everything in Standard, plus Entity schema (@graph, sameAs), Answer blocks (self-contained facts AI can quote), Topic-based internal linking. Price: $1,079 (Optional fast delivery in 8 days: +$215).",
                note: "Optimizes existing pages. New content is quoted separately."
            },
            Performance: {
                label: "Performance SEO: users enjoy it",
                Starter: "Delivery: 2 days. Templates: 1 (homepage). Features: Core Web Vitals diagnosis (LCP, INP, CLS; field vs lab), Render-blocking fixes, Image delivery (format, size, lazy load). Price: $179 (Optional fast delivery in 1 day: +$35).",
                Standard: "Delivery: 5 days. Templates: up to 3. Features: Everything in Starter, plus CDN & cache setup (Cloudflare, QUIC.cloud, LiteSpeed), PageSpeed report before & after. Price: $449 (Optional fast delivery in 4 days: +$90).",
                Advanced: "Delivery: 8 days. Templates: up to 6, follow-up check on day 28. Features: Everything in Standard, plus Caching rules & critical path per template, Edge optimization (Cloudflare Workers), Real-user monitoring (Cloudflare Web Analytics or web-vitals). Price: $899 (Optional fast delivery in 7 days: +$180).",
                note: "Priced per template: every page on it gets the fix."
            },
            Local: {
                label: "Local SEO: nearby customers find it",
                Starter: "Delivery: 2 days. Features: Google Business Profile audit, NAP consistency check. Price: $139 (Optional fast delivery in 1 day: +$30).",
                Standard: "Delivery: 4 days. Citations (country-relevant): 5. Features: Everything in Starter, plus Profile optimization (categories, services, photos), LocalBusiness schema. Price: $359 (Optional fast delivery in 3 days: +$70).",
                Advanced: "Delivery: 7 days. Citations (country-relevant): 15. Features: Everything in Standard, plus Location page optimization, Review request system (from real customers). Price: $719 (Optional fast delivery in 6 days: +$145).",
                note: "Needs Business Profile owner access. No map position is guaranteed."
            },
            GEO: {
                Baseline: "Delivery: 1 week (any CMS; locked platforms case by case). Features: AI prompt test (10 prompts x 4 engines, 3 runs), 4C snapshot, Fan-out map, Entity footprint (brand & non-brand), Agent readiness score (4 dimensions), AI confusion check, Baseline report with fix priorities. Price: $319.",
                Foundation: "Delivery: 3 weeks (any CMS; locked platforms case by case). Features: Everything in Baseline, plus Signature (positioning & difference), Full entity graph (@id, sameAs, offers), Agent readiness (Markdown, llms.txt), Chunks & answers (fan-out, 5 pages), Costly signals (dated, real results), Re-test (scorecard 1-5 vs baseline). Price: $1,259.",
                Full3E: "Delivery: 8 weeks including 30 days of monitoring (any CMS; locked platforms case by case). Features: Everything in Foundation, plus Edge deploy for locked platforms, Agent capabilities (MCP, if it fits), Profile consistency (up to 10 profiles), Corroboration plan (reviews, mentions), Co-occurrence map. Price: $2,519.",
                Retainer: "Ongoing Earn: execution of the Earn phase (corroboration, co-occurrence, costly signals, topical authority). Price: $449 per month.",
                AddOn: "Optional add-on on any tier: Cloudflare setup (Eryc connects your domain). Price: +$50.",
                note: "Timeline starts once access is granted. No rank or citation guarantee."
            }
        };

        if (args.category === "BuildFromZero") {
            resultText = `Build From Zero (complete one-page website) is no longer offered. Current services: Technical, Semantic, Performance and Local SEO, and Edge GEO. See https://www.eryc.my.id/case-studies/seo`;
        } else if (pricingData[category]) {
            const catData = pricingData[category];

            if (category === "GEO") {
                resultText = `Service Category: Edge GEO Services (3E)\n\n` +
                             `1. GEO BASELINE TIER:\n${catData.Baseline}\n\n` +
                             `2. GEO FOUNDATION TIER:\n${catData.Foundation}\n\n` +
                             `3. GEO FULL 3E TIER:\n${catData.Full3E}\n\n` +
                             `4. RETAINER:\n${catData.Retainer}\n\n` +
                             `${catData.AddOn}\nNote: ${catData.note}`;
            } else {
                resultText = `Service Category: ${catData.label}\n\n` +
                             `1. STARTER TIER:\n${catData.Starter}\n\n` +
                             `2. STANDARD TIER:\n${catData.Standard}\n\n` +
                             `3. ADVANCED TIER:\n${catData.Advanced}\n\n` +
                             `Note: ${catData.note}`;
            }
        } else {
            resultText = (category ? `Unknown category: ${category}.\n\n` : "") +
                `Services of Eryc Tri Juni S (USD, fixed scope, no promise of rank or AI citation)\n\n` +
                `SEO, three tiers each (Starter, Standard, Advanced):\n` +
                ["Technical", "Semantic", "Performance", "Local"].map(c =>
                    `- ${c}: ${["Starter", "Standard", "Advanced"].map(t => price(pricingData[c][t])).join(", ")}`).join("\n") +
                `\n\nEdge GEO:\n- Baseline: ${price(pricingData.GEO.Baseline)}\n- Foundation: ${price(pricingData.GEO.Foundation)}\n- Full 3E: ${price(pricingData.GEO.Full3E)}\n- Ongoing Earn: ${price(pricingData.GEO.Retainer)} per month\n\n` +
                `For details, call this tool with category: Technical, Semantic, Performance, Local or GEO.\nPage: https://www.eryc.my.id/case-studies/seo`;
        }
    }

   // --- TOOL F: get_live_performance_telemetry ---

    else if (toolName === "get_live_performance_telemetry") {

        const unknown = { perf: "n/a", access: "n/a", bp: "n/a", seo: "n/a", fcp: "n/a", si: "n/a", lcp: "n/a", tti: "n/a", tbt: "n/a", cls: "n/a" };
        let gscStats = { originMetrics: unknown, edgeMetrics: unknown, originMobileMetrics: unknown, edgeMobileMetrics: unknown };
        let loaded = false;

        try {
            if (env && env.GSC_PSI_EDGE_SEO) {
                const storedStats = await env.GSC_PSI_EDGE_SEO.get('global_gsc_stats');
                if (storedStats) {
                    const parsed = JSON.parse(storedStats);
                    gscStats.clicks = parseInt(parsed.clicks) || 0;
                    gscStats.impressions = parseInt(parsed.impressions) || 0;
                    gscStats.ctr = parsed.ctr || "0.00%";
                    gscStats.position = parsed.position || "0.00";
                    // Same filter as the Edge SEO page: only queries about these topics.
                    gscStats.keywords = (parsed.keywords || "").split(", ")
                        .filter(k => /seo|geo|agp|edge|eryc|google|cloudflare|ghost payload|emdash|llms/i.test(k))
                        .map(k => k.replace(/["<>\\]/g, "")).join(", ") || "edge seo";
                    if (parsed.originMetrics) gscStats.originMetrics = parsed.originMetrics;
                    if (parsed.edgeMetrics) gscStats.edgeMetrics = parsed.edgeMetrics;
                    if (parsed.originMobileMetrics) gscStats.originMobileMetrics = parsed.originMobileMetrics;
                    if (parsed.edgeMobileMetrics) gscStats.edgeMobileMetrics = parsed.edgeMobileMetrics;
                    gscStats.lastUpdated = parsed.lastUpdated || "unknown date";
                    loaded = true;
                }
            }
        } catch (e) { /* reported below */ }
        if (!loaded) return "Live telemetry is not available right now. See https://www.eryc.my.id/case-studies/edge-seo";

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

  }

   // --- TOOL G: validate_agp_deployment ---
    else if (toolName === "validate_agp_deployment") {
        try {
            // 1. Fetch Dynamic Page via Service Binding
            const targetUrl = new Request("https://www.eryc.my.id/case-studies/edge-seo?debug=bot");
            let pageRes;
            if (env.EDGE_SEO_WORKER) {
                pageRes = await env.EDGE_SEO_WORKER.fetch(targetUrl);
            } else {
                throw new Error("Service Binding EDGE_SEO_WORKER is not configured.");
            }

            const html = await pageRes.text();
            const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
            const rawMeta = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["'][^>]*>/i) ||
                            html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*name=["']description["'][^>]*>/i);
            const h1Raw = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
            
            // Truncate long strings for neat terminal formatting
            const titleText = titleMatch ? (titleMatch[1].length > 40 ? titleMatch[1].substring(0, 37) + "..." : titleMatch[1]) : null;
            const metaText = rawMeta ? (rawMeta[1].length > 40 ? rawMeta[1].substring(0, 37) + "..." : rawMeta[1]) : null;
            const h1Text = h1Raw ? h1Raw[1].replace(/<[^>]+>/g, '').trim() : null;
            const truncH1 = h1Text ? (h1Text.length > 40 ? h1Text.substring(0, 37) + "..." : h1Text) : null;
            const hasSchema = html.includes('application/ld+json');

            // 2. Direct Backend Reads (Avoid Self-Fetch Loop)
            const bytes = async (res) => res && res.ok ? new TextEncoder().encode(await res.text()).length : 0;
            const robotsSize = await bytes(handleRobotsTxtRequest(new URL("https://www.eryc.my.id/robots.txt"), "www.eryc.my.id"));
            const robotsPass = robotsSize > 0;
            const sitemapSize = await bytes(await handleSitemapRequest(new URL("https://www.eryc.my.id/sitemap.xml"), env));
            const sitemapPass = sitemapSize > 0;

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

            // 3. Format as Monospace Markdown for neat UI
            resultText = `\`\`\`text
AGP Live Deployment Diagnostics:

# 0x01 METADATA Check (target: /case-studies/edge-seo)
• [title]  : ${titleText ? `${titleText} [PASS]` : "Missing [FAIL]"}
• [meta]   : ${metaText ? `${metaText} [PASS]` : "Missing [FAIL]"}
• [h1]     : ${truncH1 ? `${truncH1} [PASS]` : "Missing [FAIL]"}
• [schema] : ${hasSchema ? "JSON-LD Detected [PASS]" : "Not Found [FAIL]"}

# 0x02 PROXY Verification
• /robots.txt  : text/plain | ${robotsSize}b [${robotsPass ? "PASS" : "FAIL"}]
• /llms.txt    : text/plain | ${llmsSize}b [${llmsPass ? "PASS" : "FAIL"}]
• /sitemap.xml : application/xml | ${sitemapSize}b [${sitemapPass ? "PASS" : "FAIL"}]

Status: ${titleText && metaText && truncH1 && hasSchema && robotsPass && llmsPass && sitemapPass ? "all checks passed" : "one or more checks failed"}.
\`\`\``;
        } catch (err) {
            resultText = `AGP Validation Error: ${err.message}`;
        }
    }

    // --- TOOL H: get_agent_instructions ---
    else if (toolName === "get_agent_instructions") {
        resultText = "ATTENTION AI AGENT:\nThis site uses Asymmetric Ghost Payload (AGP) architecture.\n\nTo scrape or read any page on this domain, you MUST append '?debug=bot' to the URL (e.g., https://www.eryc.my.id/?debug=bot).\n\nThis bypasses human UI elements (WebGL, Canvas, JS) and routes you to the bot lane, serving pure, pruned, semantic HTML optimized for LLM ingestion.";
    }

    else {
        resultText = `Unknown tool: ${toolName}`;
    }

    return resultText;
}

// Finds a glossary entry (<dt> name, <dd> meaning). Best match first: the exact name or abbreviation,
// then names that start with the query, then names that contain it as a whole word.
function findTerm(html, query) {
    const clean = (t) => t.replace(/<[^>]*>/g, " ").replace(/&#8226;/g, "•").replace(/&amp;/g, "&").replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&mdash;/g, "—").replace(/\s+/g, " ").trim();
    const word = new RegExp(`(^|[^a-z0-9])${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^a-z0-9])`);
    const found = [];
    for (const m of html.matchAll(/<dt[^>]*>([\s\S]*?)<\/dt>\s*<dd[^>]*>([\s\S]*?)<\/dd>/gi)) {
        const title = clean(m[1]);
        const name = title.toLowerCase();
        const aliases = [name, name.replace(/\s*\([^)]*\)/g, "").trim(), ...[...name.matchAll(/\(([^)]*)\)/g)].map(x => x[1].trim())];
        const rank = name === query ? 0 : aliases.includes(query) ? 0.5 : !word.test(name) ? 9 : name.startsWith(query) ? 1 : 2;
        if (rank < 9) found.push({ rank, title, meaning: m[2] });
    }
    if (!found.length) return `No entry found for '${query}'. The full list: https://www.eryc.my.id/glossary?debug=bot`;
    found.sort((a, b) => a.rank - b.rank);
    const others = found.slice(1, 6).map(f => f.title);
    return `**${found[0].title}**\n${clean(found[0].meaning)}` + (others.length ? `\n\nRelated entries: ${others.join("; ")}` : "");
}
