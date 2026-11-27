# Jaider Feliciana — Website

Website for Jaider Feliciana's web design, social media and ads services in Aruba.
Built with [Next.js](https://nextjs.org) and hosted on [Vercel](https://vercel.com).

## Run it locally

Requires Node.js 20.9 or newer.

```sh
npm install
npm run dev
```

Open http://localhost:3000.

## Editing content

Almost everything you'd want to change is in **`src/content/site.ts`**:

- WhatsApp number, email and social links
- Services, their prices and images
- Pricing packages
- Course details and spots left (`course.spotsLeft`)
- Process steps and contact-form topics
- `showPricing` to hide or show the pricing section
- `booking`: the sessions on the `/book` planner page, and your Cal.com username

### Booking planner (/book)

The planner uses [Cal.com](https://cal.com). Booked times disappear from the calendar
automatically. To turn it on:

1. Create a free Cal.com account and set your hours under **Availability**.
2. Create two event types whose links end in `free-consultation` (30 min) and `1-on-1` (60 min).
3. Put your Cal.com username in `booking.calUsername` in `src/content/site.ts`.

Until then the page offers booking through WhatsApp.

The country list in the planner's time zone picker (`src/content/timezones.ts`) is generated from
the IANA time zone database. To refresh it: `node scripts/generate-timezones.mjs`.

Images live in `src/assets/`. Styling is in `src/app/globals.css`.

## Client service agreement (/agreement)

Clients read the agreement, fill in their details and sign with a finger or mouse. Signed
agreements appear in the admin panel under **Agreements**, where you countersign them and can
print or save them as PDF. Create a personal link there with the service and price filled in.
The terms are in `src/content/agreement.ts`; when you change them, also change `version`.
Signing needs the database (see below).

## Admin panel (/admin)

A private dashboard for running the business: Cal.com bookings, clients, earnings, tasks,
website visitors and a Grok AI assistant. Everything is set in the Vercel project (**Settings → Environment Variables**),
then redeploy:

| Setting | What it does |
| --- | --- |
| `ADMIN_PASSWORD` | Your login password. Without it, nobody can log in. |
| Upstash Redis (Vercel **Storage** tab) | Stores clients, payments and visitor counts. Connecting it adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` automatically. |
| `CAL_API_KEY` | Reads bookings from Cal.com (Cal.com → Settings → Developer → API keys). |
| `XAI_API_KEY` | Turns on the Grok assistant (console.x.ai → API Keys). Optional: `XAI_MODEL` to choose the model. |

The **Setup** page inside the panel shows what is connected.

## Project structure

| Path | What it is |
| --- | --- |
| `src/app/(site)/` | The public pages (home, booking planner) |
| `src/app/` | Root layout, metadata, global styles, favicon |
| `src/components/` | One component per page section |
| `src/content/site.ts` | All text, prices and contact details |
| `src/app/admin/`, `src/lib/admin/` | The admin panel |
| `src/components/motion/` | Smooth scrolling (Lenis) and homepage scroll animations (GSAP) |
| `src/components/reactbits/` | Animated components from React Bits (keep `LICENSE.md` with them) |
| `src/assets/` | Photos and service images |
| `design/` | Original design export (reference only, not deployed) |

## Animations

Public pages only; the admin panel scrolls normally.

- **Lenis** (smooth scrolling) is started once in `src/components/motion/SmoothScroll.tsx`, which is
  loaded by `src/app/(site)/layout.tsx`. It runs on GSAP's clock and keeps ScrollTrigger in sync.
  Phones keep their own touch scrolling. Link to a section with a normal `href="#id"`: Lenis glides there.
  For a box with its own scrollbar, add `data-lenis-prevent` to it.
- **Cinematic homepage scenes** (`HomeMotion.tsx`): the headline lines slide up out of masks, the hero
  layers move at different speeds, and three scenes pin (hold still) while they play: the statement whose
  words light up (text in `manifesto` in `src/content/site.ts`), the services sliding sideways (wide screens
  only), and the call-to-action banner opening in a circle.
- **Scroll-synced animations** (GSAP ScrollTrigger with `scrub`): tied to the scroll position, so they play
  forward when scrolling down and rewind when scrolling up. Homepage: `src/components/motion/HomeMotion.tsx`
  (hero exit, section and card reveals, price cards tipping up, counting numbers, process bars, photo
  parallax); service pages: `ServiceMotion.tsx`; shared reveal: `scrollReveal.ts`; top progress bar:
  `ScrollProgress.tsx`. Add `data-motion` to an element to keep it out of the reveals.
- **Site background** (`src/components/motion/SiteBackground.tsx`): React Bits **Grainient**, a slowly flowing
  lavender/pink gradient behind every public page (drawn at half resolution to stay light), whose colours
  shift towards rose as you scroll (GSAP ScrollTrigger, smoothed by Lenis). Phones and reduced-motion visitors
  get the same gradient as a still CSS background. Its colours are light enough to keep all text readable
  (4.5:1); small labels on the background use `--violet-text`.
- **Hero globe** (`src/components/Globe.tsx`, WebGL: drawn by the graphics card; it turns and tips with the
  scroll) and the **digital rain** behind the call-to-action banner
  (`src/components/motion/CtaRain.tsx`) are drawn on a plain canvas, no library. Both pause when off
  screen, use fewer points/columns on phones and stay still for reduced motion.
- **React Bits**: `SplitText` (Services and Pricing headings) and `Grainient` (site background).
  Add another component with its official registry, TypeScript + CSS version:

  ```sh
  npx shadcn@4.23.0 add @react-bits/<Name>-TS-CSS
  npm install --save-exact gsap@3.15.1 @gsap/react@2.1.2   # the installer loosens the version pins; this restores them
  ```

  Pick components that only need `gsap` (or nothing) to keep the site light.

Visitors whose device asks for reduced motion get no animation and normal scrolling.
Versions are pinned exactly: `lenis` 1.3.27, `gsap` 3.15.1, `@gsap/react` 2.1.2.

## Publishing

The site is deployed by Vercel, which is connected to this GitHub repository.
Every push to `main` updates the live site; pushes to other branches get a preview link.

## Build

```sh
npm run build   # production build
npm start       # serve the production build locally
```
