# Big Bull — Red Carpet AI Slideshow

Next.js app that turns a selfie or group photo into several AI-styled red-carpet scenes using **OpenAI GPT Image** or **Google Gemini (Nano Banana)**, then shows them in a dedicated slideshow view.

## Prerequisites

- Node.js 22+
- **OpenAI (recommended):** API key with access to GPT Image models (e.g. `gpt-image-2.6-flare`) and billing enabled
- **Or Gemini:** [Gemini API key](https://aistudio.google.com/) with an image model such as `gemini-2.5-flash-image`

## Setup

```bash
cp .env.example .env.local
# Add OPENAI_API_KEY and/or GEMINI_API_KEY to .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

| Variable | Description |
|----------|-------------|
| `IMAGE_PROVIDER` | `auto` (default), `openai`, or `gemini` |
| `OPENAI_API_KEY` | OpenAI key; used first when `auto` |
| `OPENAI_IMAGE_MODEL` | Default `gpt-image-2.6-flare` (`images.edit`) |
| `GEMINI_API_KEY` | Google AI Studio key (Nano Banana) |
| `GEMINI_IMAGE_MODEL` | Default `gemini-2.5-flash-image` |
| `RED_CARPET_VARIANT_COUNT` | How many AI images per upload; each uses one random prompt from a fixed pool of 20 (default `4`) |
| `SESSION_TTL_HOURS` | Hours before session files are pruned (default `24`) |
| `USER_AUTH_CODE` | Shared studio gate code (checked before employee sign-in) |
| `ADMIN_STUDIO_CODE` | 4-digit admin employee code; can delete any upload |
| `STUDIO_CODE_PEPPER` | Optional secret mixed into hashed employee codes on sessions |

## Studio access

1. **Studio access code** — matches `USER_AUTH_CODE` on the server.  
2. **Employee code** — 4 digits, stored in `localStorage` with the access code. Uploads are tied to that employee code; only the owner (or admin) can delete or regenerate. Admin uses the `ADMIN_STUDIO_CODE` employee code.

## Routes

- `/` — upload and generate
- `/show/all` — slideshow of **every** generated photo across all uploads
- `/show/[sessionId]` — slideshow for one upload only
- `POST /api/generate` — multipart `file` field
- `GET /api/sessions/[id]` — session JSON

- **Local:** files under `.data/sessions/` (gitignored).
- **Vercel:** use Blob store **`party-slideshow-blob`**. In the project **Storage** tab, connect that store to the app and redeploy (sets `BLOB_READ_WRITE_TOKEN`). Local: `vercel env pull`. Health check: `GET /api/health/blob`. Disk `.data/` does not work on serverless.

## Cost

Gemini 2.5 Flash Image pricing is documented by Google (on the order of ~$0.039 per output image at 1024×1024). Each upload runs one API call per variant.

## Deploy notes

`/api/generate` sets `maxDuration = 300` for long runs. Prefer `next start` or a container; serverless hosts may need async jobs for many variants.