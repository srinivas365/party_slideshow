import { randomInt } from "node:crypto";
import type { SessionManifest } from "@/lib/sessions/store-types";
import { getRedCarpetVariantCount } from "@/lib/config";

export type RedCarpetVariant = {
  id: string;
  label: string;
  prompt: string;
};

const COMMON_SUFFIX = `Keep every person from the upload instantly recognizable: same face, age, skin tone, body proportions, and head count — do not add, remove, or merge people. Elevate them into believable A-list Hollywood movie stars: couture styling, confident star power, magazine-cover presence. Do not imitate or name any specific real celebrity. Photorealistic, ultra-high-end celebrity photography — rich detail, cinematic color, no plastic skin.`;

/** Fixed catalog size; each generated image uses one randomly chosen prompt from this pool. */
export const RED_CARPET_PROMPT_POOL_SIZE = 19;

export const RED_CARPET_VARIANTS: RedCarpetVariant[] = [
  {
    id: "classic-red-carpet",
    label: "Hollywood Premiere",
    prompt: `Transform the uploaded photo into a blockbuster Hollywood movie premiere red-carpet moment. Dress everyone in show-stopping designer gowns and tailored tuxedos, diamond-level jewelry, flawless glam hair and makeup. Crimson carpet, brass stanchions, screaming paparazzi flashes, towering marquee glow — pure movie-star arrival energy.
${COMMON_SUFFIX}`,
  },
  {
    id: "film-festival-arrival",
    label: "Cannes Arrival",
    prompt: `Transform the uploaded photo into an ultra-glamorous Cannes Film Festival red-carpet arrival at the Palais. Haute couture fashion, Riviera evening light, Mediterranean elegance, velvet ropes, banks of photographers, and the confident poise of global cinema royalty.
${COMMON_SUFFIX}`,
  },
  {
    id: "magazine-portrait",
    label: "Vanity Fair Cover",
    prompt: `Transform the uploaded photo into a Vanity Fair–style Hollywood cover shoot. Luxe designer wardrobe, sculpted lighting, rich jewel tones, subtle smoke or satin backdrop, poses that radiate wealth, fame, and effortless star charisma — editorial perfection.
${COMMON_SUFFIX}`,
  },
  {
    id: "celebrity-awards-night",
    label: "Oscar Night",
    prompt: `Transform the uploaded photo into a black-tie Academy Awards–level arrival. Museum-worthy evening wear, statement jewelry, deep crimson carpet, golden uplighting, limousine-drop grandeur, and the joy of a career-defining Hollywood night.
${COMMON_SUFFIX}`,
  },
  {
    id: "charity-gala",
    label: "Met Gala Evening",
    prompt: `Transform the uploaded photo into a Met Gala–inspired fundraising gala arrival. Avant-garde couture, bold fashion statements, museum steps, dramatic flash bulbs, art-world meets Hollywood wealth — unapologetically extravagant and famous.
${COMMON_SUFFIX}`,
  },
  {
    id: "tv-awards-lobby",
    label: "Golden Globes Lobby",
    prompt: `Transform the uploaded photo into an awards-season ballroom lobby moment worthy of the Golden Globes. Liquid-silk dresses, sharp tuxedos, champagne glow, palm installations, and the polished charm of television and film elite mingling before the show.
${COMMON_SUFFIX}`,
  },
  {
    id: "press-junket",
    label: "Studio Portrait",
    prompt: `Transform the uploaded photo into a major-studio blockbuster press portrait. Star-grade wardrobe, manicured publicity styling, luxury hotel or soundstage backdrop, beauty-dish lighting — the cast looks like the highest-paid names on the marquee.
${COMMON_SUFFIX}`,
  },
  {
    id: "rooftop-premiere",
    label: "LA Rooftop Premiere",
    prompt: `Transform the uploaded photo into an exclusive Los Angeles rooftop movie premiere. Designer cocktail and evening wear, skyline bokeh, velvet lounge decor, champagne sparkle, and the magnetic aura of Hollywood power players at sunset.
${COMMON_SUFFIX}`,
  },
  {
    id: "indie-screening",
    label: "Sundance Spotlight",
    prompt: `Transform the uploaded photo into a Sundance Film Festival standout premiere — indie credibility with A-list styling. Elevated chic layers, park City mountain-night atmosphere, intimate carpet, and the glow of tomorrow's Hollywood breakouts turned stars.
${COMMON_SUFFIX}`,
  },
  {
    id: "documentary-festival",
    label: "Venice Lido",
    prompt: `Transform the uploaded photo into a Venice Film Festival Lido red-carpet moment. Old-world European glamour, refined couture, lagoon twilight, ornate venue lights, and the aura of serious cinema royalty on the world stage.
${COMMON_SUFFIX}`,
  },
  {
    id: "streaming-launch",
    label: "Streaming World Premiere",
    prompt: `Transform the uploaded photo into a billion-dollar streaming series world premiere. Futuristic luxury fashion, LED cathedral walls, neon glamour, bodyguards and press wall blur — global superstar talent unveiling their next hit show.
${COMMON_SUFFIX}`,
  },
  {
    id: "step-and-repeat",
    label: "Paparazzi Wall",
    prompt: `Transform the uploaded photo into a high-voltage step-and-repeat celebrity photo. Flash bursts from every angle, couture premiere outfits, press-wall geometry (no readable logos), telephoto compression — front-page tabloid meets prestige Hollywood.
${COMMON_SUFFIX}`,
  },
  {
    id: "golden-hour-premiere",
    label: "Château Marmont Glow",
    prompt: `Transform the uploaded photo into an Old Hollywood golden-hour premiere outside a legendary LA hotel. Sun-kissed skin on designer silk and satin, vintage limousine hint, warm film-star lighting, timeless Tinseltown mystique.
${COMMON_SUFFIX}`,
  },
  {
    id: "winter-awards-arrival",
    label: "Winter Awards Season",
    prompt: `Transform the uploaded photo into peak winter awards-season arrival under heated marquee lights. Fur-trimmed couture coats over gowns and tuxedos, jewel flashes, valet carpet, breath in cold air — billionaire glam in January.
${COMMON_SUFFIX}`,
  },
  {
    id: "summer-festival-casual",
    label: "Monte Carlo Summer",
    prompt: `Transform the uploaded photo into a Monte Carlo summer film gala on the Riviera. Yacht-club luxury, white dinner jackets and flowing designer resort couture, Mediterranean sun, yacht masts and casino lights — European movie-star summer.
${COMMON_SUFFIX}`,
  },
  {
    id: "talk-show-green-room",
    label: "Late Night Stardom",
    prompt: `Transform the uploaded photo into a pre–late-night-show green room portrait. Tailored designer suits and sleek dresses, immaculate grooming, plush Hollywood studio décor, warm key light — guests who own the couch and the ratings.
${COMMON_SUFFIX}`,
  },
  {
    id: "fashion-week-sidewalk",
    label: "Paris Fashion Week",
    prompt: `Transform the uploaded photo into Paris Fashion Week celebrity front-row energy captured street-side. Head-to-toe runway couture, statement bags and sunglasses, paparazzi frenzy, Haussmann architecture — fashion royalty and Hollywood crossed.
${COMMON_SUFFIX}`,
  },
  {
    id: "movie-photocall",
    label: "Franchise Photocall",
    prompt: `Transform the uploaded photo into a global franchise blockbuster photocall. Matching superstar styling for the entire cast, massive studio backdrop (no readable titles), battalion of photographers — billion-dollar box-office faces united.
${COMMON_SUFFIX}`,
  },
  {
    id: "critics-screening",
    label: "BAFTA Soirée",
    prompt: `Transform the uploaded photo into an intimate BAFTA-style soirée arrival. British tailoring and elegant gowns, low golden lobby light, velvet rope, whispered prestige — critically adored Hollywood royalty at their most refined.
${COMMON_SUFFIX}`,
  },
];

function shuffleVariants(pool: RedCarpetVariant[]): RedCarpetVariant[] {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    const tmp = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = tmp;
  }
  return copy;
}

/** One random prompt from the pool (uniform). */
export function pickRandomVariant(): RedCarpetVariant {
  return RED_CARPET_VARIANTS[randomInt(RED_CARPET_VARIANTS.length)]!;
}

/**
 * Pick `count` prompts at random from the pool — distinct when count ≤ pool size,
 * otherwise extra slots reuse random prompts.
 */
export function pickRandomVariants(count: number): RedCarpetVariant[] {
  const n = Math.max(count, 1);
  const shuffled = shuffleVariants(RED_CARPET_VARIANTS);
  if (n <= shuffled.length) return shuffled.slice(0, n);
  const out = [...shuffled];
  while (out.length < n) out.push(pickRandomVariant());
  return out;
}

export function getVariantById(id: string): RedCarpetVariant | undefined {
  return RED_CARPET_VARIANTS.find((v) => v.id === id);
}

/** Legacy: first N prompts in catalog order (pre-random sessions). */
export function getActiveVariants(count: number): RedCarpetVariant[] {
  return RED_CARPET_VARIANTS.slice(0, count);
}

export function resolveVariantForSession(
  manifest: SessionManifest,
  index: number,
): RedCarpetVariant | undefined {
  const planned = manifest.plannedVariants?.find((p) => p.index === index);
  if (planned) {
    const fromId = getVariantById(planned.variantId);
    if (fromId) return fromId;
  }
  return getActiveVariants(getRedCarpetVariantCount())[index];
}