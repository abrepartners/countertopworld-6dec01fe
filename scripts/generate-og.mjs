#!/usr/bin/env node
// Generates branded 1200×630 OG social cards for every page.
// Uses satori (JSX → SVG) + @resvg/resvg-js (SVG → PNG).
// Runs at build time — zero runtime cost.

import fs__claims from 'node:fs';
const CLAIMS = JSON.parse(fs__claims.readFileSync(new URL('../src/data/claims.json', import.meta.url)));
import { writeFileSync, mkdirSync } from 'fs';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { join } from 'path';

const OUT = join(import.meta.dirname, '..', 'public', 'og');
mkdirSync(OUT, { recursive: true });

// Fetch Google Fonts as ArrayBuffers
async function loadFont(url) {
  const res = await fetch(url);
  return res.arrayBuffer();
}

// Direct font file URLs (woff2 doesn't work with satori, use ttf)
const FONT_URLS = {
  displayLight: 'https://fonts.gstatic.com/s/cormorantgaramond/v21/co3umX5slCNuHLi8bLeY9MK7whWMhyjypVO7abI26QOD_qE6GnM.ttf',
  display: 'https://fonts.gstatic.com/s/cormorantgaramond/v21/co3umX5slCNuHLi8bLeY9MK7whWMhyjypVO7abI26QOD_s06GnM.ttf',
  body: 'https://fonts.gstatic.com/s/inter/v20/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfMZg.ttf',
  bodyMedium: 'https://fonts.gstatic.com/s/inter/v20/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuI6fMZg.ttf',
  mono: 'https://fonts.gstatic.com/s/jetbrainsmono/v24/tDbY2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKxjPQ.ttf',
};

const COLORS = {
  obsidian: '#0A0A0A',
  stoneGold: '#C9A84C',
  stoneGoldDim: 'rgba(201, 168, 76, 0.35)',
  stoneGoldFaint: 'rgba(201, 168, 76, 0.08)',
  veinWhite: '#F5F0EB',
  coolGray: '#9C9A96',
};

const pages = [
  // Homepage
  { slug: 'home', title: 'Stone Countertops,\nFabricated in Arkansas', subtitle: 'Bryant & Rogers Showrooms', tag: null },
  // Stone pages
  { slug: 'stones-engineered-quartz', title: 'Engineered Quartz\nCountertops', subtitle: 'Care, Cost & Design Guide', tag: 'MATERIAL GUIDE' },
  { slug: 'stones-natural-granite', title: 'Natural Granite\nCountertops', subtitle: 'Care, Cost & Design Guide', tag: 'MATERIAL GUIDE' },
  { slug: 'stones-marble', title: 'Marble\nCountertops', subtitle: 'Care, Cost & Design Guide', tag: 'MATERIAL GUIDE' },
  { slug: 'stones-quartzite', title: 'Quartzite\nCountertops', subtitle: 'Care, Cost & Design Guide', tag: 'MATERIAL GUIDE' },
  { slug: 'stones-porcelain', title: 'Porcelain\nCountertops', subtitle: 'Care, Cost & Design Guide', tag: 'MATERIAL GUIDE' },
  { slug: 'stones-soapstone-onyx', title: 'Soapstone & Onyx\nCountertops', subtitle: 'Care, Cost & Design Guide', tag: 'MATERIAL GUIDE' },
  // Service pages
  { slug: 'builders', title: 'Builder & Contractor\nServices', subtitle: `${CLAIMS.turnaroundTitle} · Volume Pricing`, tag: 'TRADE PROGRAM' },
  { slug: 'commercial-countertops', title: 'Commercial Countertop\nFabrication', subtitle: 'For Arkansas General Contractors', tag: 'COMMERCIAL' },
  { slug: 'designers', title: 'Designer & Architect\nFabrication', subtitle: 'Exotic Stone · Sasso-Lux Finishes', tag: 'TRADE PROGRAM' },
  { slug: 'shower-remodel', title: 'Porcelain Shower\nRemodel', subtitle: `Installed in ${CLAIMS.showerInstallDays} · Cut in Arkansas`, tag: 'SHOWER PROGRAM' },
  { slug: 'book', title: 'Book a\nShowroom Visit', subtitle: 'Bryant & Rogers, Arkansas', tag: 'SCHEDULE' },
  // Blog
  { slug: 'blog', title: 'Countertop Guides,\nPricing & Trends', subtitle: 'From an Arkansas Fabricator', tag: 'BLOG' },
  { slug: 'blog-granite-vs-quartz-countertops-arkansas', title: 'Granite vs. Quartz\nCountertops', subtitle: 'An Arkansas Homeowner\'s Guide', tag: 'BLOG' },
  { slug: 'blog-countertop-cost-arkansas-2026', title: 'Countertop Cost\nin Arkansas (2026)', subtitle: 'Granite, Quartz, Marble Pricing', tag: 'BLOG' },
  { slug: 'blog-countertop-trends-arkansas-2026', title: '2026 Countertop\nTrends in Arkansas', subtitle: 'Materials, Colors & Finishes', tag: 'BLOG' },
  { slug: 'blog-leathered-granite-countertops-arkansas', title: 'Leathered Granite\nCountertops', subtitle: 'What It Is & Why It\'s Trending', tag: 'BLOG' },
  { slug: 'blog-how-to-choose-countertop-fabricator-arkansas', title: 'How to Choose a\nCountertop Fabricator', subtitle: 'An Arkansas Buyer\'s Guide', tag: 'BLOG' },
  { slug: 'blog-outdoor-kitchen-countertops-arkansas', title: 'Outdoor Kitchen\nCountertops', subtitle: 'Best Materials for Arkansas Weather', tag: 'BLOG' },
  // Knowledge Center
  { slug: 'knowledge', title: 'Stone Knowledge\nCenter', subtitle: 'Countertop Materials Guide', tag: 'LEARN' },
  { slug: 'knowledge-stone-types-compared', title: 'Countertop Materials\nCompared (2026)', subtitle: 'Six Materials Side by Side', tag: 'KNOWLEDGE' },
  { slug: 'knowledge-countertop-fabrication-process', title: 'Countertop Fabrication\nProcess Explained', subtitle: 'Slab Selection to Installation', tag: 'KNOWLEDGE' },
  { slug: 'knowledge-countertop-pricing-guide', title: 'Countertop Pricing\nGuide (2026)', subtitle: 'What Drives Cost by Material', tag: 'KNOWLEDGE' },
  { slug: 'knowledge-countertop-care-maintenance', title: 'Countertop Care\n& Maintenance', subtitle: 'Sealing, Cleaning & Durability', tag: 'KNOWLEDGE' },
  { slug: 'knowledge-countertop-design-selection', title: 'Countertop Design\n& Selection', subtitle: 'Choosing the Right Stone', tag: 'KNOWLEDGE' },
  { slug: 'knowledge-working-with-countertop-professionals', title: 'Working with\nCountertop Professionals', subtitle: 'Builders, Designers & Homeowners', tag: 'KNOWLEDGE' },
  // Knowledge Center — Cluster Pages
  { slug: 'knowledge-quartzite-vs-quartz-difference', title: 'Quartzite vs. Quartz:\nWhat\'s the Difference?', subtitle: 'Natural Stone vs. Engineered', tag: 'KNOWLEDGE' },
  { slug: 'knowledge-is-marble-right-for-your-kitchen', title: 'Is Marble Right\nfor Your Kitchen?', subtitle: 'Honest Trade-offs Explained', tag: 'KNOWLEDGE' },
  { slug: 'knowledge-best-countertop-material-for-kitchens', title: 'Best Countertop Material\nfor Kitchens (2026)', subtitle: 'Material-by-Material Breakdown', tag: 'KNOWLEDGE' },
  { slug: 'knowledge-what-is-laser-templating', title: 'What Is Laser\nTemplating?', subtitle: 'Modern Countertop Measurement', tag: 'KNOWLEDGE' },
  { slug: 'knowledge-countertop-edge-profiles-guide', title: 'Countertop Edge\nProfiles Guide', subtitle: 'Every Option Explained', tag: 'KNOWLEDGE' },
  { slug: 'knowledge-countertop-seam-placement', title: 'Countertop Seam\nPlacement', subtitle: 'Where Seams Go & Why', tag: 'KNOWLEDGE' },
  { slug: 'knowledge-countertop-remnants-save-money', title: 'Countertop Remnants:\nSave 40-60%', subtitle: 'Same Stone, Lower Cost', tag: 'KNOWLEDGE' },
  { slug: 'knowledge-what-is-included-countertop-quote', title: 'What\'s Included in\na Countertop Quote?', subtitle: 'Line Items Explained', tag: 'KNOWLEDGE' },
  { slug: 'knowledge-countertop-cost-by-kitchen-size', title: 'Countertop Cost\nby Kitchen Size', subtitle: 'Arkansas Budget Guide 2026', tag: 'KNOWLEDGE' },
  { slug: 'knowledge-how-to-seal-granite-countertops', title: 'How to Seal\nGranite Countertops', subtitle: 'When You Actually Need To', tag: 'KNOWLEDGE' },
  { slug: 'knowledge-fix-marble-etch-marks', title: 'How to Fix\nMarble Etch Marks', subtitle: 'And Prevent New Ones', tag: 'KNOWLEDGE' },
  { slug: 'knowledge-outdoor-countertop-winter-care', title: 'Outdoor Countertop\nWinter Care', subtitle: 'Arkansas Freeze-Thaw Protection', tag: 'KNOWLEDGE' },
  { slug: 'knowledge-waterfall-countertop-island-guide', title: 'Waterfall Countertop\nIslands', subtitle: 'Design, Cost & Installation', tag: 'KNOWLEDGE' },
  { slug: 'knowledge-mixing-countertop-materials', title: 'Mixing Countertop\nMaterials', subtitle: 'When Two Stones Work Better', tag: 'KNOWLEDGE' },
  { slug: 'knowledge-honed-vs-polished-countertops', title: 'Honed vs. Polished\nCountertops', subtitle: 'Which Finish Is Right?', tag: 'KNOWLEDGE' },
  { slug: 'knowledge-countertop-project-timeline', title: 'Countertop Project\nTimeline', subtitle: 'Start to Finish in Arkansas', tag: 'KNOWLEDGE' },
  { slug: 'knowledge-builder-countertop-program', title: 'Builder Countertop\nPrograms', subtitle: 'Volume Partnerships Explained', tag: 'KNOWLEDGE' },
  { slug: 'knowledge-questions-to-ask-countertop-fabricator', title: 'Questions to Ask\nYour Fabricator', subtitle: 'Before You Sign', tag: 'KNOWLEDGE' },
  // City / Service Area pages
  { slug: 'areas', title: 'Service Areas\nAcross Arkansas', subtitle: 'Bryant & Rogers Showrooms', tag: 'SERVICE AREAS' },
  { slug: 'areas-little-rock', title: 'Countertops in\nLittle Rock, AR', subtitle: '~15 min from Bryant Showroom', tag: 'SERVICE AREA' },
  { slug: 'areas-bryant', title: 'Countertops in\nBryant, AR', subtitle: 'Flagship Showroom & Fabrication', tag: 'SERVICE AREA' },
  { slug: 'areas-rogers', title: 'Countertops in\nRogers, AR', subtitle: '18,700 sq ft NWA Facility', tag: 'SERVICE AREA' },
  { slug: 'areas-bentonville', title: 'Countertops in\nBentonville, AR', subtitle: '~10 min from Rogers Showroom', tag: 'SERVICE AREA' },
  { slug: 'areas-fayetteville', title: 'Countertops in\nFayetteville, AR', subtitle: '~25 min via I-49', tag: 'SERVICE AREA' },
  { slug: 'areas-springdale', title: 'Countertops in\nSpringdale, AR', subtitle: '~15 min from Rogers Showroom', tag: 'SERVICE AREA' },
  { slug: 'areas-benton', title: 'Countertops in\nBenton, AR', subtitle: '~10 min from Bryant Showroom', tag: 'SERVICE AREA' },
  { slug: 'areas-conway', title: 'Countertops in\nConway, AR', subtitle: '~30 min from Bryant Showroom', tag: 'SERVICE AREA' },
  { slug: 'areas-hot-springs', title: 'Countertops in\nHot Springs, AR', subtitle: '~50 min from Bryant Showroom', tag: 'SERVICE AREA' },
  // Legal / compliance
  { slug: 'privacy', title: 'Privacy\nPolicy', subtitle: 'How We Handle Your Information', tag: 'LEGAL' },
  { slug: 'sms-terms', title: 'SMS Terms\n& Conditions', subtitle: 'Our Text Messaging Program', tag: 'LEGAL' },
];

function buildCard({ title, subtitle, tag }) {
  const lines = title.split('\n');
  return {
    type: 'div',
    props: {
      style: {
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: COLORS.obsidian,
        padding: '60px 70px',
        position: 'relative',
        overflow: 'hidden',
      },
      children: [
        // Subtle corner accent — top right
        {
          type: 'div',
          props: {
            style: {
              position: 'absolute',
              top: '0',
              right: '0',
              width: '300px',
              height: '300px',
              background: `radial-gradient(circle at top right, ${COLORS.stoneGoldFaint}, transparent 70%)`,
            },
          },
        },
        // Gold line at top
        {
          type: 'div',
          props: {
            style: {
              width: '60px',
              height: '2px',
              backgroundColor: COLORS.stoneGold,
              marginBottom: '8px',
            },
          },
        },
        // Tag
        tag
          ? {
              type: 'div',
              props: {
                style: {
                  fontFamily: 'JetBrains Mono',
                  fontSize: '13px',
                  letterSpacing: '4px',
                  color: COLORS.stoneGold,
                  marginBottom: '24px',
                },
                children: tag,
              },
            }
          : {
              type: 'div',
              props: { style: { marginBottom: '24px' } },
            },
        // Title
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              flexDirection: 'column',
              flex: '1',
              justifyContent: 'center',
            },
            children: [
              ...lines.map((line) => ({
                type: 'div',
                props: {
                  style: {
                    fontFamily: 'Cormorant Garamond',
                    fontSize: '62px',
                    fontWeight: 300,
                    color: COLORS.veinWhite,
                    lineHeight: '1.1',
                    letterSpacing: '-0.02em',
                  },
                  children: line,
                },
              })),
              // Subtitle
              subtitle
                ? {
                    type: 'div',
                    props: {
                      style: {
                        fontFamily: 'Inter',
                        fontSize: '20px',
                        fontWeight: 400,
                        color: COLORS.coolGray,
                        marginTop: '16px',
                      },
                      children: subtitle,
                    },
                  }
                : null,
            ].filter(Boolean),
          },
        },
        // Bottom bar: brand left, domain right
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderTop: `1px solid ${COLORS.stoneGoldDim}`,
              paddingTop: '20px',
            },
            children: [
              {
                type: 'div',
                props: {
                  style: {
                    fontFamily: 'Cormorant Garamond',
                    fontSize: '22px',
                    fontWeight: 500,
                    color: COLORS.stoneGold,
                    letterSpacing: '-0.01em',
                  },
                  children: 'Countertop World',
                },
              },
              {
                type: 'div',
                props: {
                  style: {
                    fontFamily: 'JetBrains Mono',
                    fontSize: '13px',
                    color: COLORS.coolGray,
                    letterSpacing: '1px',
                  },
                  children: 'countertopworldar.com',
                },
              },
            ],
          },
        },
      ],
    },
  };
}

async function main() {
  console.log('Loading fonts...');
  const [displayLight, display, body, bodyMedium, mono] = await Promise.all([
    loadFont(FONT_URLS.displayLight),
    loadFont(FONT_URLS.display),
    loadFont(FONT_URLS.body),
    loadFont(FONT_URLS.bodyMedium),
    loadFont(FONT_URLS.mono),
  ]);

  const fonts = [
    { name: 'Cormorant Garamond', data: displayLight, weight: 300, style: 'normal' },
    { name: 'Cormorant Garamond', data: display, weight: 500, style: 'normal' },
    { name: 'Inter', data: body, weight: 400, style: 'normal' },
    { name: 'Inter', data: bodyMedium, weight: 500, style: 'normal' },
    { name: 'JetBrains Mono', data: mono, weight: 400, style: 'normal' },
  ];

  let count = 0;
  for (const page of pages) {
    const card = buildCard(page);
    const svg = await satori(card, {
      width: 1200,
      height: 630,
      fonts,
    });

    const resvg = new Resvg(svg, {
      fitTo: { mode: 'width', value: 1200 },
    });
    const png = resvg.render().asPng();

    writeFileSync(join(OUT, `${page.slug}.png`), png);
    count++;
  }

  console.log(`Generated ${count} OG social cards in public/og/`);
}

main().catch((err) => {
  console.error('OG generation failed:', err);
  process.exit(1);
});
