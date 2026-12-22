export type RedCarpetVariant = {
  id: string;
  label: string;
  prompt: string;
};

const IDENTITY_PREFIX = `Transform this photo into an ultra-luxurious, photorealistic A-list red-carpet arrival — the kind of image seen on premium entertainment magazines and premiere live feeds.
Preserve the exact faces, bone structure, skin tones, hairlines, expressions, body proportions, and spatial relationships of every person in the input image.
Do not add, remove, or merge people. Elevate wardrobe to couture red-carpet formal: tailored tuxedos, designer gowns, satin and velvet textures, subtle jewelry, polished shoes, grooming and makeup enhanced but still recognizably the same individuals.
Cinematic color grading, 85mm portrait lens look, crisp focus on subjects, creamy bokeh behind them, natural skin pores and highlights (no plastic skin).
Aspirational celebrity premiere energy and opulence — never depict, name, or imitate any specific real celebrity or trademarked event logo.`;

export const RED_CARPET_VARIANTS: RedCarpetVariant[] = [
  {
    id: "classic-premiere",
    label: "Classic premiere",
    prompt: `${IDENTITY_PREFIX}
Scene: legendary Hollywood movie premiere at dusk. Plush crimson carpet with subtle light reflections, polished brass stanchions, burgundy velvet ropes, towering marquee lights and soft lens flares.
Crowd of elegantly dressed guests and photographers blurred in the background. Step-and-repeat press wall with abstract art-deco geometry and soft bokeh bulbs (no readable text, brand names, or faces of strangers in sharp focus).
Warm golden key light from above, gentle fill from camera flashes, confident premiere pose, atmosphere of glamour and anticipation.`,
  },
  {
    id: "awards-night",
    label: "Awards night",
    prompt: `${IDENTITY_PREFIX}
Scene: black-tie awards night arrival under a grand porte-cochère. Deep ruby carpet, champagne-gold uplighting, crystal chandeliers scattering prismatic highlights, ornate ballroom doors and floral installations.
Rich contrast, jewel-tone evening wear catching specular highlights on fabric and metal accents. Statue-like red-carpet stance or gracious wave, velvet rope line, security and valets softly out of focus.
Mood: peak Hollywood prestige, expensive, celebratory, magazine cover quality.`,
  },
  {
    id: "paparazzi",
    label: "Paparazzi moment",
    prompt: `${IDENTITY_PREFIX}
Scene: high-energy paparazzi gauntlet on a saturated red carpet. Burst of off-camera flashes creating star-shaped highlights, long telephoto compression, shallow depth of field isolating the subjects.
Surrounding press silhouettes, mic booms, and camera lenses at the edges of frame (no identifiable bystander faces). Mid-stride movement or candid laugh, wind in hair or coat lapel, dramatic chiaroscuro on cheekbones.
Glossy nightlife polish, slight motion blur on background only, front-page celebrity candid aesthetic.`,
  },
  {
    id: "festival-blue",
    label: "International festival",
    prompt: `${IDENTITY_PREFIX}
Scene: world-class international film festival blue-carpet arrival at blue hour. Cool teal and sapphire accent lights mixing with warm skin tones, modern glass pavilion and Mediterranean palm silhouettes.
Designer fashion-forward formal wear, architectural steps and railings lined with soft LED strips, distant city lights and searchlight beams in hazy sky.
European couture festival vibe: effortless confidence, cinematic widescreen framing, refined editorial photography, subtle sea breeze elegance.`,
  },
];

export function getActiveVariants(count: number): RedCarpetVariant[] {
  return RED_CARPET_VARIANTS.slice(0, count);
}