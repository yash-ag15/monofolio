import Head from 'next/head';
import dynamic from 'next/dynamic';
import { NAV } from '../src/app/nav.js';
import { FAQ } from '../src/content/faq.js';

// One page serves every address — / (landing), /signin, /signup and each app screen (/dashboard, /resume …).
// The app runs in the browser (localStorage, iframes, canvas), so it is loaded on the client only, and it switches
// screens itself without page loads (src/app/router.js). Unknown addresses get a real 404.
const Root = dynamic(() => import('../src/app/Root.jsx'), { ssr: false, loading: () => <div className="boot" aria-label="Loading" /> });
// The landing page's words, in the HTML itself — search engines and AI crawlers (GPTBot, ClaudeBot, PerplexityBot …)
// mostly don't run JavaScript, so without this they'd see an empty page. Same copy as the landing page, read by
// crawlers and screen readers while the spinner shows; the app replaces it once it loads.
const LandingRoot = dynamic(() => import('../src/app/Root.jsx'), { ssr: false, loading: () => <div className="boot" aria-label="Loading"><LandingCopy /></div> });

const SCREENS = Object.fromEntries(NAV.flatMap((g) => g.items.map((i) => [i.id, i.label])));
const PAGES = { '': '', signin: 'Sign in', signup: 'Create account', ...SCREENS };

export function getStaticPaths() {
  return { paths: Object.keys(PAGES).map((r) => ({ params: { slug: r ? [r] : [] } })), fallback: false };
}
export function getStaticProps({ params }) {
  return { props: { route: params.slug?.[0] || '' } };
}

// What Google, WhatsApp, LinkedIn and X show for the site — written in the words people search with.
const SITE = 'https://monofolio.in';
const TITLE = 'Monofolio — Free Portfolio Website & Resume Builder';
const DESCRIPTION = 'Make your portfolio website and an ATS-friendly resume in minutes. Free for developers: portfolio maker, resume builder, ATS checker and cover letters.';
const LD = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'Monofolio', url: `${SITE}/`, logo: `${SITE}/icon-512.png` },
    { '@type': 'WebSite', name: 'Monofolio', url: `${SITE}/`, publisher: { '@id': `${SITE}/#org` } },
    {
      '@type': 'WebApplication',
      name: 'Monofolio',
      url: `${SITE}/`,
      description: DESCRIPTION,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Any (web browser)',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
      featureList: ['Portfolio website builder', 'Resume builder with ATS-friendly templates', 'ATS resume checker', 'Cover letter generator', 'GitHub profile README generator', 'Developer card'],
      publisher: { '@id': `${SITE}/#org` },
    },
    {
      '@type': 'FAQPage',
      mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
  ],
};

const TOOLS = [
  ['Portfolio website builder', 'Fill in your profile once, pick from dozens of themes or describe the look you want, and AI builds it. Download a single index.html and host it free on GitHub Pages, Netlify or Vercel.'],
  ['Resume & CV builder', 'One-page, ATS-friendly resume templates, filled in from your profile. Export as PDF.'],
  ['ATS resume checker', 'See your resume as hiring software reads it — with the fixes that matter most.'],
  ['Resume tailoring', 'Paste a job post, close the keyword gaps, and let AI suggest bullet points.'],
  ['Cover letter generator', 'A personal letter for each company, written from your real projects.'],
  ['GitHub profile README generator', 'Profile READMEs from clean to wild — badges, stats, the contribution snake.'],
  ['Developer card', 'A shareable card with a QR code to your portfolio, for LinkedIn and events.'],
];

function LandingCopy() {
  return (
    <div className="seo-copy">
      <h1>Monofolio — free portfolio website and resume builder</h1>
      <p>
        Monofolio turns one profile into your portfolio website, an ATS-ready resume, cover letters, a GitHub README and a shareable dev card — with AI that builds the look you describe. Free, made for college students and developers, no sign-up needed.
      </p>
      <h2>Everything you need to apply</h2>
      <ul>
        {TOOLS.map(([t, d]) => (
          <li key={t}>
            <strong>{t}:</strong> {d}
          </li>
        ))}
      </ul>
      <h2>How it works</h2>
      <ol>
        <li>Fill in your Dev Identity — name, skills, projects, education — once. Or import your old resume PDF.</li>
        <li>Pick a look — choose a theme, tweak colours, fonts, 3D and motion, or tell AI what you want.</li>
        <li>Download and apply — your site as one index.html, your resume as PDF, plus a README and a dev card.</li>
      </ol>
      <h2>Questions, answered</h2>
      {FAQ.map(([q, a]) => (
        <div key={q}>
          <h3>{q}</h3>
          <p>{a}</p>
        </div>
      ))}
    </div>
  );
}

export default function Page({ route }) {
  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        {route ? (
          // app screens and sign-in: private and empty without the user's data — keep them out of search results
          <>
            <title>{`${PAGES[route]} — Monofolio`}</title>
            <meta name="robots" content="noindex" />
          </>
        ) : (
          <>
            <title>{TITLE}</title>
            <meta name="description" content={DESCRIPTION} />
            <meta name="keywords" content="portfolio website, free portfolio maker, portfolio builder, resume builder, free resume builder, ATS resume, ATS checker, cover letter, GitHub README generator, developer portfolio" />
            <link rel="canonical" href={`${SITE}/`} />
            <meta property="og:type" content="website" />
            <meta property="og:site_name" content="Monofolio" />
            <meta property="og:url" content={`${SITE}/`} />
            <meta property="og:title" content={TITLE} />
            <meta property="og:description" content={DESCRIPTION} />
            <meta property="og:image" content={`${SITE}/og-image.png`} />
            <meta property="og:image:width" content="1200" />
            <meta property="og:image:height" content="630" />
            <meta property="og:image:alt" content="Monofolio — free portfolio website and resume builder" />
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={TITLE} />
            <meta name="twitter:description" content={DESCRIPTION} />
            <meta name="twitter:image" content={`${SITE}/og-image.png`} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(LD) }} />
          </>
        )}
      </Head>
      {route ? <Root /> : <LandingRoot />}
    </>
  );
}
