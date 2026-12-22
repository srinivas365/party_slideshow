export type RedCarpetVariant = {
  id: string;
  label: string;
  prompt: string;
};

const COMMON_SUFFIX = `Preserve the original facial identities, age, skin tone, body proportions, and number of people. Avoid excessive retouching, extravagant accessories, artificial-looking skin, and unrealistic body transformations. Produce a photorealistic, high-quality photograph.`;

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
];

export function getActiveVariants(count: number): RedCarpetVariant[] {
  return RED_CARPET_VARIANTS.slice(0, count);
}