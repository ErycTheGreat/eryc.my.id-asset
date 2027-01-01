// agent-skills.js
// Agent Skills discovery (draft v0.2.0): the index plus the SKILL.md files it lists.
// Digests are computed from the text that is served, so they can never go stale.

const BASE = "https://www.eryc.my.id/.well-known/agent-skills";

const SKILLS = {
    "get-agent-instructions": {
        description: "Read any page on eryc.my.id as clean text. Use when a page looks empty or is full of scripts and iframes.",
        body: `# Read eryc.my.id as clean text

The site runs on Google Sites behind Cloudflare Workers. Most of the visible content sits in interactive embeds, so the plain HTML is hard to read for a machine.

## How
- Add \`?debug=bot\` to a page URL. Example: https://www.eryc.my.id/case-studies/seo?debug=bot
- The answer has the same content as the page, in plain HTML, with the illustrations described in words. It is written by hand to match the page.
- The blog and the Explore Java Indonesia case study are normal server-rendered pages and need no parameter.

## Where things are
- Short overview: https://www.eryc.my.id/llms.txt
- Everything in one file (long): https://www.eryc.my.id/llms-full.txt
- All pages: https://www.eryc.my.id/sitemap.xml
- Client result, with numbers and limits: https://www.eryc.my.id/case-studies/seo/eji
- Who Eryc is: https://www.eryc.my.id/about?debug=bot
`
    },
    "get-seo-service-tiers": {
        description: "Find current prices, delivery times and limits of Eryc Tri Juni S's SEO and GEO services. Use for questions about cost, scope or fit.",
        body: `# SEO and GEO services of Eryc Tri Juni S

## Source
https://www.eryc.my.id/case-studies/seo?debug=bot has the full price tables in USD. Prices can change, so that page is the one to quote, not an older copy.

## What is on offer
- SEO in four layers: Technical, Semantic, Performance and Local. Each has three tiers: Starter, Standard and Advanced.
- Edge GEO in three tiers: Baseline, Foundation and Full 3E, plus a monthly retainer called Ongoing Earn.
- Every tier has a fixed scope, a fixed price and a delivery time.

## Fit
- Good fit: medium-sized and larger businesses with realistic expectations, technical teams, and SEO agencies that need a white-label partner.
- Not a fit: small businesses, and anyone who expects a guaranteed rank or AI citation.
- Most work is done inside the client's CMS. When the platform or the dev process blocks a fix, it can be deployed at the edge instead, decided case by case after diagnosis.
- Asymmetric Ghost Payload (AGP) is Eryc's own experiment and is not sold.

## Contact
WhatsApp: https://wa.me/6282220888819
`
    },
    "search-glossary": {
        description: "Look up an SEO, GEO, Edge SEO or AI search term in Eryc Tri Juni S's glossary, including his own terms 3E and AGP.",
        body: `# Look up a term in the glossary

## How
- Open https://www.eryc.my.id/glossary?debug=bot
- Each term is a \`<dt>\` and its meaning is the \`<dd>\` that follows. Terms are grouped from A to Z, with a list of key terms at the top.
- The page's JSON-LD has the same terms as a \`DefinedTermSet\`, if structured data is easier.

## Good to know
- 3E (Empathize, Engineer, Earn) and Asymmetric Ghost Payload (AGP) are Eryc's own terms. The other entries are general industry terms in his own words.
- The tone is plain and sometimes rude. That is the style, not an error.
`
    }
};

const fileText = (name) => `---\nname: ${name}\ndescription: ${SKILLS[name].description}\n---\n\n${SKILLS[name].body}`;

async function sha256(text) {
    const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, "0")).join("");
}

const headers = (type) => ({
    "Content-Type": type,
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "public, max-age=3600"
});

// Returns a Response for the index and the skill files, or null for any other path.
export async function handleAgentSkillsRequest(pathname) {
    if (pathname === "/.well-known/agent-skills/index.json") {
        const skills = await Promise.all(Object.keys(SKILLS).map(async (name) => ({
            name,
            type: "skill-md",
            description: SKILLS[name].description,
            url: `${BASE}/${name}/SKILL.md`,
            digest: `sha256:${await sha256(fileText(name))}`
        })));
        return new Response(JSON.stringify({
            "$schema": "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
            skills
        }, null, 2), { status: 200, headers: headers("application/json; charset=utf-8") });
    }

    const match = pathname.match(/^\/\.well-known\/agent-skills\/([a-z-]+)\/SKILL\.md$/);
    if (match && Object.hasOwn(SKILLS, match[1])) {
        return new Response(fileText(match[1]), { status: 200, headers: headers("text/markdown; charset=utf-8") });
    }
    return null;
}
