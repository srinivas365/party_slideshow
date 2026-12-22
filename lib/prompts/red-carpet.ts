import { randomInt } from "node:crypto";
import type { SessionManifest } from "@/lib/sessions/store-types";
import { getRedCarpetVariantCount } from "@/lib/config";

export type RedCarpetVariant = {
  id: string;
  label: string;
  prompt: string;
};

const COMMON_SUFFIX = `Preserve the original facial identities, age, skin tone, body proportions, and number of people. Avoid excessive retouching, extravagant accessories, artificial-looking skin, and unrealistic body transformations. Produce a photorealistic, high-quality photograph.`;

/** Fixed catalog size; each generated image uses one randomly chosen prompt from this pool. */
export const RED_CARPET_PROMPT_POOL_SIZE = 20;

export const RED_CARPET_VARIANTS: RedCarpetVariant[] = [
  {
    id: "classic-red-carpet",
    label: "Classic Red Carpet",
    prompt: `Transform the uploaded photo into a realistic movie premiere red-carpet photograph. Dress the people in stylish, semi-formal outfits with a red carpet, simple event backdrop, and soft camera flashes. Preserve their facial features, skin tones, and natural expressions. Keep the atmosphere elegant yet approachable.
${COMMON_SUFFIX}`,
  },
  {
    id: "film-festival-arrival",
    label: "Film Festival Arrival",
    prompt: `Transform the uploaded photo into a candid celebrity arrival at a film festival. Use smart-casual outfits, a modest red carpet, photographers in the background, and natural evening lighting. Maintain everyone's original identity and create a relaxed, confident appearance.
${COMMON_SUFFIX}`,
  },
  {
    id: "magazine-portrait",
    label: "Magazine Portrait",
    prompt: `Transform the uploaded photo into a contemporary entertainment magazine photoshoot. Use modern, understated fashion, a neutral studio backdrop, warm lighting, and natural poses. Make the people look stylish and confident without excessive makeup, jewellery, or extravagant clothing.
${COMMON_SUFFIX}`,
  },
  {
    id: "celebrity-awards-night",
    label: "Celebrity Awards Night",
    prompt: `Transform the uploaded photo into a realistic awards-night photograph. Dress the people in tasteful party wear, with a crimson carpet, subtle stage lighting, and an elegant event entrance. Capture a cheerful, candid moment that feels authentic rather than overly glamorous.
${COMMON_SUFFIX}`,
  },
  {
    id: "charity-gala",
    label: "Charity Gala",
    prompt: `Transform the uploaded photo into a refined charity gala arrival. Use polished semi-formal attire, a short burgundy carpet, soft uplighting, and a simple branded step-and-repeat backdrop (no readable logos). Keep faces natural and expressions warm and approachable.
${COMMON_SUFFIX}`,
  },
  {
    id: "tv-awards-lobby",
    label: "TV Awards Lobby",
    prompt: `Transform the uploaded photo into a television awards show lobby moment. Smart evening wear, carpeted aisle, muted camera lights, and velvet ropes in the background. Casual confident poses as if pausing for photographers before entering the venue.
${COMMON_SUFFIX}`,
  },
  {
    id: "press-junket",
    label: "Press Junket",
    prompt: `Transform the uploaded photo into a press junket portrait setup. Contemporary business-casual to semi-formal clothing, neutral interview backdrop, soft key light and gentle fill. Friendly, conversational expressions like mid-interview publicity stills.
${COMMON_SUFFIX}`,
  },
  {
    id: "rooftop-premiere",
    label: "Rooftop Premiere",
    prompt: `Transform the uploaded photo into an evening rooftop premiere party. Stylish cocktail attire, city lights bokeh behind, modest red runner and glass railings. Natural skin and relaxed celebratory mood at golden blue hour.
${COMMON_SUFFIX}`,
  },
  {
    id: "indie-screening",
    label: "Indie Screening",
    prompt: `Transform the uploaded photo into an independent film screening arrival. Understated fashionable clothing, narrow red carpet outside a classic cinema, string lights and a small crowd blurred behind. Authentic documentary-style photography feel.
${COMMON_SUFFIX}`,
  },
  {
    id: "documentary-festival",
    label: "Documentary Festival",
    prompt: `Transform the uploaded photo into a documentary film festival entrance. Smart-casual layers, subdued carpet, festival signage shapes without readable text, overcast or soft daylight. Honest, editorial candid energy.
${COMMON_SUFFIX}`,
  },
  {
    id: "streaming-launch",
    label: "Streaming Launch",
    prompt: `Transform the uploaded photo into a modern streaming series launch event. Trendy but not extreme outfits, LED accent wall with abstract color gradients (no logos), photo-lounge lighting. Confident red-carpet stance without stiff posing.
${COMMON_SUFFIX}`,
  },
  {
    id: "step-and-repeat",
    label: "Step-and-Repeat",
    prompt: `Transform the uploaded photo into a classic step-and-repeat red-carpet photo. Semi-formal premiere outfits, repeating geometric press wall pattern, balanced flash lighting from both sides. Sharp focus on subjects, soft background blur.
${COMMON_SUFFIX}`,
  },
  {
    id: "golden-hour-premiere",
    label: "Golden Hour Premiere",
    prompt: `Transform the uploaded photo into an outdoor movie premiere at sunset. Warm golden-hour light on faces, light formal wear, carpet and stanchions, palm or urban skyline softly out of focus. Natural smiles and minimal retouching.
${COMMON_SUFFIX}`,
  },
  {
    id: "winter-awards-arrival",
    label: "Winter Awards Arrival",
    prompt: `Transform the uploaded photo into a winter awards-season arrival. Elegant coats over evening wear, breath of cold air feel, carpet under marquee lights, valets and guests blurred in background. Cozy glamorous but realistic winter premiere.
${COMMON_SUFFIX}`,
  },
  {
    id: "summer-festival-casual",
    label: "Summer Festival Casual",
    prompt: `Transform the uploaded photo into a summer open-air film festival arrival. Breezy smart-casual outfits, shorter carpet on grass or boardwalk, bright daylight with open shade on faces. Easy, sunlit confidence.
${COMMON_SUFFIX}`,
  },
  {
    id: "behind-the-scenes",
    label: "Behind the Scenes",
    prompt: `Transform the uploaded photo into a behind-the-scenes publicity still before a premiere. Wardrobe touch-up casual polish, corridor or backstage area with equipment crates softly visible, natural mixed lighting. Candid, documentary tone.
${COMMON_SUFFIX}`,
  },
  {
    id: "talk-show-green-room",
    label: "Talk Show Green Room",
    prompt: `Transform the uploaded photo into a late-night talk show green room portrait. Modern tailored outfits, plush sofa or muted studio wall, warm tungsten-friendly lighting. Relaxed seated or standing pose like pre-show publicity.
${COMMON_SUFFIX}`,
  },
  {
    id: "fashion-week-sidewalk",
    label: "Fashion Week Sidewalk",
    prompt: `Transform the uploaded photo into a fashion-week sidewalk moment outside a venue. Contemporary understated runway-adjacent fashion (not runway extreme), photographers at a distance, urban curb and carpet snippet. Effortless street-style confidence.
${COMMON_SUFFIX}`,
  },
  {
    id: "movie-photocall",
    label: "Movie Photocall",
    prompt: `Transform the uploaded photo into an official movie photocall. Coordinated semi-formal looks, simple studio cyclorama or muted color backdrop, even softbox lighting. Group-friendly framing with everyone clearly recognizable.
${COMMON_SUFFIX}`,
  },
  {
    id: "critics-screening",
    label: "Critics Screening",
    prompt: `Transform the uploaded photo into an intimate critics screening reception. Cocktail attire, small velvet rope and modest carpet in a art-house lobby, wine-hour ambient light. Sophisticated, low-key premiere atmosphere.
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