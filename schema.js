export function getJsonLdSchema() {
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
			  "hasPart": { "@id": "https://www.eryc.my.id/blog/#blog" }
			},
			{
			  "@type": "ImageObject",
			  "@id": "https://www.eryc.my.id/assets/image/logo-512x512.webp",
			  "url": "https://www.eryc.my.id/assets/image/logo-512x512.webp",
			  "width": 512,
			  "height": 512,
			  "caption": "Eryc Tri Juni S – Edge SEO & GEO Specialist",
			  "inLanguage": "en"
			},
			{
			  "@type": "ImageObject",
			  "@id": "https://www.eryc.my.id/assets/image/homepage-screenshot.webp",
			  "url": "https://www.eryc.my.id/assets/image/homepage-screenshot.webp",
			  "caption": "Homepage – Eryc Tri Juni S | Edge SEO & GEO Specialist",
			  "inLanguage": "en"
			},
			{
			  "@type": "ProfilePage",
			  "@id": "https://www.eryc.my.id/#webpage",
			  "url": "https://www.eryc.my.id/",
			  "name": "Edge SEO & GEO Specialist Malang | Eryc Tri Juni S",
			  "description": "Eryc Tri Juni S is an Edge SEO & GEO Specialist in Malang, Indonesia—engineering system-based marketing, constraint-bypassing architectures, and Asymmetric Ghost Payloads.",
			  "isPartOf": { "@id": "https://www.eryc.my.id/#website" },
			  "mainEntity": { "@id": "https://www.eryc.my.id/#person" },
			  "about": { "@id": "https://www.eryc.my.id/#person" },
			  "primaryImageOfPage": { "@id": "https://www.eryc.my.id/assets/image/homepage-screenshot.webp" },
			  "inLanguage": "en",
			  "dateCreated": "2024-01-01T00:00:00+07:00",
			  "datePublished": "2024-01-01T00:00:00+07:00",
			  "dateModified": "2027-01-01T00:00:00+07:00"
			},
			{
			  "@type": "Person",
			  "@id": "https://www.eryc.my.id/#person",
			  "name": "Eryc Tri Juni S",
			  "description": "Edge SEO & GEO Specialist in Malang, Indonesia—engineering constraint-bypassing web architectures and data-driven marketing systems. Creator of the 3E framework (Empathize, Engineer, Earn) and Asymmetric Ghost Payload (AGP). Works with medium-sized and larger businesses, and white-label for SEO agencies.",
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
				  { "@type": "EducationalOccupationalCredential", "credentialCategory": "degree", "name": "Bachelor of Engineering – Electrical & Electronics Engineering", "recognizedBy": { "@type": "CollegeOrUniversity", "name": "Brawijaya University", "sameAs": "https://ub.ac.id/" } },
				  { "@type": "EducationalOccupationalCredential", "credentialCategory": "Professional Certificate", "name": "Google Digital Marketing & E-commerce Professional Certificate", "url": "https://www.coursera.org/account/accomplishments/verify/J72RMZM37829", "recognizedBy": { "@type": "Organization", "name": "Google" } },
				  { "@type": "EducationalOccupationalCredential", "credentialCategory": "Certificate", "name": "Fundamentals of Digital Marketing", "recognizedBy": { "@type": "Organization", "name": "Google Digital Academy" } },
				  { "@type": "EducationalOccupationalCredential", "credentialCategory": "Certificate", "name": "Google Analytics Certified", "recognizedBy": { "@type": "Organization", "name": "Google" } },
				  { "@type": "EducationalOccupationalCredential", "credentialCategory": "Certificate", "name": "Google Ads Search Professional Certified", "recognizedBy": { "@type": "Organization", "name": "Google" } },
				  { "@type": "EducationalOccupationalCredential", "credentialCategory": "Certificate", "name": "Looker Certified Business Analyst", "recognizedBy": { "@type": "Organization", "name": "Google Looker" } },
				  { "@type": "EducationalOccupationalCredential", "credentialCategory": "Certificate", "name": "Semrush Marketing Academy Certificate Professional", "recognizedBy": { "@type": "Organization", "name": "Semrush" } }
				],
			  "subjectOf": [
				  { "@type": "TechArticle", "@id": "https://doi.org/10.5281/zenodo.25892483", "url": "https://zenodo.org/records/25892483", "name": "Asymmetric Ghost Payload (AGP): a technical note on edge SEO for a locked CMS", "headline": "Asymmetric Ghost Payload (AGP): a technical note on edge SEO for a locked CMS", "identifier": { "@type": "PropertyValue", "propertyID": "DOI", "value": "10.5281/zenodo.25892483" }, "author": { "@id": "https://www.eryc.my.id/#person" }, "datePublished": "2027-01-02", "version": "1.0", "inLanguage": "en", "license": "https://creativecommons.org/licenses/by/4.0/", "publisher": { "@type": "Organization", "name": "Zenodo", "url": "https://zenodo.org/" } },
				  { "@type": "Article", "@id": "https://www.eryc.my.id/case-studies/seo/eji#article", "url": "https://www.eryc.my.id/case-studies/seo/eji", "headline": "GEO Case Study | $4,634 Booked via ChatGPT in First 31 Days", "inLanguage": "en" },
				{
				  "@type": "CreativeWork",
				  "@id": "https://www.eryc.my.id/llms.txt",
				  "url": "https://www.eryc.my.id/llms.txt",
				  "name": "LLMs.txt – Eryc Tri Juni S",
				  "description": "Concise machine-readable index of Eryc Tri Juni S's expertise, projects, and Edge SEO concepts for LLM ingestion.",
				  "encodingFormat": "text/plain",
				  "inLanguage": "en"
				},
				{
				  "@type": "CreativeWork",
				  "@id": "https://www.eryc.my.id/llms-full.txt",
				  "url": "https://www.eryc.my.id/llms-full.txt",
				  "name": "LLMs-Full.txt – Eryc Tri Juni S",
				  "description": "Full machine-readable document of Eryc Tri Juni S's portfolio, case studies, and AGP architecture for deep LLM ingestion.",
				  "encodingFormat": "text/plain",
				  "inLanguage": "en"
				}
			  ],
			  "knowsAbout": [
				  { "@type": "DefinedTerm", "@id": "https://www.eryc.my.id/glossary#3E", "name": "3E", "alternateName": "Empathize, Engineer, Earn", "description": "The SEO and GEO framework of Eryc Tri Juni S: Empathize, Engineer, Earn.", "url": "https://www.eryc.my.id/case-studies/seo", "inDefinedTermSet": { "@id": "https://www.eryc.my.id/glossary#definedTermSet" } },
				{
				  "@type": "DefinedTerm",
				  "@id": "https://www.eryc.my.id/glossary#AsymmetricGhostPayload",
				  "name": "Asymmetric Ghost Payload",
				  "alternateName": "AGP",
				  "description": "An edge architecture where origin state is decoupled from crawler ingestion and pre-rendered semantic payloads are injected mid-flight at the network edge.",
				  "inDefinedTermSet": { "@id": "https://www.eryc.my.id/glossary#definedTermSet" }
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
				"https://orcid.org/0009-0004-6264-3324",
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
			  "name": "Eryc Tri Juni S – Edge SEO & GEO Specialist Malang",
			  "telephone": "+6282220888819",
			  "url": "https://www.eryc.my.id",
			  "logo": { "@id": "https://www.eryc.my.id/assets/image/logo-512x512.webp" },
			  "image": { "@id": "https://www.eryc.my.id/assets/image/homepage-screenshot.webp" },
			  "description": "Edge SEO services in Malang, Indonesia—fixing SEO at the system layer to capture search intent that converts.",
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
			  "priceRange": "USD 139 – 2,519 (fixed scope)",
			  "areaServed": [
				{ "@type": "City", "name": "Malang", "sameAs": "https://en.wikipedia.org/wiki/Malang" },
				{ "@type": "City", "name": "Surabaya", "sameAs": "https://en.wikipedia.org/wiki/Surabaya" },
				{ "@type": "AdministrativeArea", "name": "East Java", "sameAs": "https://en.wikipedia.org/wiki/East_Java" },
				{ "@type": "Country", "name": "Indonesia", "sameAs": "https://en.wikipedia.org/wiki/Indonesia" },
				{ "@type": "Place", "name": "Worldwide" }
			  ],
			  "hasOfferCatalog": {
			  "@type": "OfferCatalog",
			  "name": "SEO & GEO Services (3E)",
			  "url": "https://www.eryc.my.id/case-studies/seo",
			  "itemListElement": [
			  	{
			  	  "@type": "AggregateOffer",
			  	  "name": "Technical SEO (Backbone): Starter, Standard, Advanced",
			  	  "lowPrice": "179",
			  	  "highPrice": "1349",
			  	  "offerCount": "3",
			  	  "priceCurrency": "USD",
			  	  "availability": "https://schema.org/InStock",
			  	  "itemOffered": { "@type": "Service", "name": "Technical SEO — crawl, index and render: Google can access it. 2 to 10 days." },
			  	  "url": "https://www.eryc.my.id/case-studies/seo"
			  	},
			  	{
			  	  "@type": "AggregateOffer",
			  	  "name": "Semantic SEO (Message): Starter, Standard, Advanced",
			  	  "lowPrice": "139",
			  	  "highPrice": "1079",
			  	  "offerCount": "3",
			  	  "priceCurrency": "USD",
			  	  "availability": "https://schema.org/InStock",
			  	  "itemOffered": { "@type": "Service", "name": "Semantic SEO — intent, entities, answer-first pages: Google & AI understand it. 2 to 9 days." },
			  	  "url": "https://www.eryc.my.id/case-studies/seo"
			  	},
			  	{
			  	  "@type": "AggregateOffer",
			  	  "name": "Performance SEO: Starter, Standard, Advanced",
			  	  "lowPrice": "179",
			  	  "highPrice": "899",
			  	  "offerCount": "3",
			  	  "priceCurrency": "USD",
			  	  "availability": "https://schema.org/InStock",
			  	  "itemOffered": { "@type": "Service", "name": "Performance SEO — Core Web Vitals, CDN, caching, edge: users enjoy it. 2 to 8 days." },
			  	  "url": "https://www.eryc.my.id/case-studies/seo"
			  	},
			  	{
			  	  "@type": "AggregateOffer",
			  	  "name": "Local SEO: Starter, Standard, Advanced",
			  	  "lowPrice": "139",
			  	  "highPrice": "719",
			  	  "offerCount": "3",
			  	  "priceCurrency": "USD",
			  	  "availability": "https://schema.org/InStock",
			  	  "itemOffered": { "@type": "Service", "name": "Local SEO — Business Profile, citations, location pages: nearby customers find it. 2 to 7 days." },
			  	  "url": "https://www.eryc.my.id/case-studies/seo"
			  	},
			  	{
			  	  "@type": "Offer",
			  	  "name": "GEO Baseline",
			  	  "price": "319",
			  	  "priceCurrency": "USD",
			  	  "priceValidUntil": "2027-12-31",
			  	  "availability": "https://schema.org/InStock",
			  	  "itemOffered": { "@type": "Service", "name": "GEO Baseline — AI prompt test, 4C snapshot, entity footprint, agent readiness score, baseline report. 1 week." },
			  	  "url": "https://www.eryc.my.id/case-studies/seo"
			  	},
			  	{
			  	  "@type": "Offer",
			  	  "name": "GEO Foundation",
			  	  "price": "1259",
			  	  "priceCurrency": "USD",
			  	  "priceValidUntil": "2027-12-31",
			  	  "availability": "https://schema.org/InStock",
			  	  "itemOffered": { "@type": "Service", "name": "GEO Foundation — signature, full entity graph, Markdown & llms.txt, chunks & answers, re-test. 3 weeks." },
			  	  "url": "https://www.eryc.my.id/case-studies/seo"
			  	},
			  	{
			  	  "@type": "Offer",
			  	  "name": "GEO Full 3E",
			  	  "price": "2519",
			  	  "priceCurrency": "USD",
			  	  "priceValidUntil": "2027-12-31",
			  	  "availability": "https://schema.org/InStock",
			  	  "itemOffered": { "@type": "Service", "name": "GEO Full 3E — edge deploy, agent capabilities, profile consistency, corroboration plan, 30-day monitoring. 8 weeks." },
			  	  "url": "https://www.eryc.my.id/case-studies/seo"
			  	},
			  	{
			  	  "@type": "Offer",
			  	  "name": "Ongoing Earn (monthly retainer)",
			  	  "priceSpecification": { "@type": "UnitPriceSpecification", "price": "449", "priceCurrency": "USD", "unitText": "MONTH" },
			  	  "priceValidUntil": "2027-12-31",
			  	  "availability": "https://schema.org/InStock",
			  	  "itemOffered": { "@type": "Service", "name": "Ongoing Earn — corroboration, co-occurrence, costly signals, topical authority. Monthly." },
			  	  "url": "https://www.eryc.my.id/case-studies/seo"
			  	}
			  ]
			}
		}
		]
    }
		</script>
		`;
	}
