// All editable website content lives here: contact details, services, prices and course info.

import type { StaticImageData } from "next/image";
import webImg from "@/assets/services/web.png";
import socialImg from "@/assets/services/social.png";
import adsImg from "@/assets/services/ads.png";
import brandImg from "@/assets/services/brand.png";
import seoImg from "@/assets/services/seo.png";
import consultImg from "@/assets/services/consult.png";
import courseImg from "@/assets/services/course.png";
import aiBotImg from "@/assets/services/ai-bot.png";
import advenzaDesktop from "@/assets/portfolio/advenza-desktop.jpg";
import advenzaMobile from "@/assets/portfolio/advenza-mobile.jpg";
import jaiderDesktop from "@/assets/portfolio/jaider-desktop.jpg";
import jaiderMobile from "@/assets/portfolio/jaider-mobile.jpg";
import advenzaLogo from "@/assets/clients/advenza-logo.png";
import jeepDesktop from "@/assets/portfolio/jeep-desktop.jpg";
import jeepMobile from "@/assets/portfolio/jeep-mobile.jpg";
import jeepLogo from "@/assets/clients/jeep-by-chance-logo.png";

// Your working hours. Shown in the Contact section and on the /book planner.
// The hours clients can actually book are set in Cal.com under "Availability"; keep both the same.
export const hours = {
  days: "Mon–Fri",
  start: "18:00",
  end: "20:00",
  timeZone: "America/Aruba",
  place: "Aruba",
};

export const contact = {
  whatsapp: "+2975600770",
  email: "jaiderfeliciana@gmail.com",
  instagram: { handle: "@felicianajaider", url: "https://www.instagram.com/felicianajaider/" },
  facebook: { handle: "Jaider Feliciana", url: "https://www.facebook.com/share/19hUQv1bGm/" },
  tiktok: { handle: "@felicianajaider", url: "https://www.tiktok.com/@felicianajaider" },
  location: `Oranjestad, Aruba · ${hours.days} ${hours.start}–${hours.end}`,
};

const phoneDigits = contact.whatsapp.replace(/[^0-9]/g, "");

export const phoneDisplay =
  phoneDigits.length === 10
    ? `+${phoneDigits.slice(0, 3)} ${phoneDigits.slice(3, 6)} ${phoneDigits.slice(6)}`
    : contact.whatsapp;

export const telHref = `tel:+${phoneDigits}`;

export function whatsappHref(text?: string) {
  return `https://wa.me/${phoneDigits}` + (text ? `?text=${encodeURIComponent(text)}` : "");
}

export const course = {
  spotsLeft: 8,
  price: "$215",
  installments: "or 2 payments of $115",
  format: "4 weeks · online · live",
  details: "2 sessions a week · recordings are yours to keep · WhatsApp group",
  modules: [
    "Foundations: who you're talking to and what you sell",
    "Build your website from A to Z",
    "Content for Instagram, Facebook and TikTok",
    "Ads, Google and measuring your results",
  ],
};

// Online booking planner on /book, powered by Cal.com.
// Put your Cal.com username here (cal.com/<username>) to turn the planner on.
// Each session's `slug` is the end of that event type's link in Cal.com: cal.com/<username>/<slug>.
// Leave `slug` empty for a session that isn't set up in Cal.com yet; it is then booked via WhatsApp.
// Your available hours, breaks and days off are set in Cal.com under "Availability".
export const booking = {
  calUsername: "jaider-feliciana-z9u6nv",
  sessions: [
    {
      slug: "30min",
      title: "Free consultation",
      duration: "30 min",
      price: "Free",
      description: "We talk about your business and what you need. You leave with clear next steps.",
    },
    {
      slug: "15min",
      title: "1-on-1 consultation",
      duration: "1 hour",
      price: "$100",
      description: "A deep dive into your business. You get a written, step-by-step plan afterwards.",
    },
  ],
};

export const showPricing = true;

// The statement on the homepage whose words light up one by one while the section stays in place.
// Words listed in `highlight` light up in violet (write them exactly as in the text, punctuation included).
export const manifesto = {
  label: "Why it works",
  text: "People in Aruba look you up on their phone before they ever call. I make sure they find you, trust you and message you.",
  highlight: ["find", "trust", "message"],
};

export const stats = [
  { value: "2 rounds", label: "Of changes included" },
  { value: "8", label: "Services under one roof" },
  { value: "100%", label: "Built mobile-first" },
  { value: "24h", label: "WhatsApp reply time" },
];

export type Service = {
  title: string;
  // The matching choice in the inquiry form (contactTopics).
  topic: string;
  description: string;
  price: string;
  priceNote?: string;
  image: StaticImageData;
  imageAlt: string;
  featured?: boolean;
};

export const services: Service[] = [
  {
    title: "Website design",
    topic: "Website design",
    description: "Fast, mobile-first websites with a WhatsApp button and a contact form that lands straight in your inbox.",
    price: "From $1,500",
    priceNote: "up to 5 pages",
    image: webImg,
    imageAlt: "Website design mockup on laptop and phone",
  },
  {
    title: "Social media marketing",
    topic: "Social media marketing",
    description: "Content for Instagram, Facebook and TikTok with a monthly plan — no more random posting.",
    price: "$550",
    priceNote: "per month",
    image: socialImg,
    imageAlt: "Social media post on a phone with app icons",
  },
  {
    title: "Meta & Google Ads",
    topic: "Ads (Meta / Google)",
    description: "Campaigns with a clear budget, the right audience and reports you can actually understand.",
    price: "$350",
    priceNote: "per month + 15% of ad spend",
    image: adsImg,
    imageAlt: "Ads dashboard on a laptop with Meta and Google Ads",
  },
  {
    title: "Branding & logo",
    topic: "Branding or logo",
    description: "Logo, colours, typography and a short brand guide so everything looks like one brand.",
    price: "From $650",
    image: brandImg,
    imageAlt: "Black and gold brand stationery",
  },
  {
    title: "SEO & Google",
    topic: "SEO / Google",
    description: "Google Business Profile, local keywords and speed — so people in Aruba find you first.",
    price: "$395",
    priceNote: "setup · $150 per month",
    image: seoImg,
    imageAlt: "Google search on a laptop",
  },
  {
    title: "1-on-1 consultation",
    topic: "1-on-1 consultation",
    description: "One hour with me: we look at your business and you leave with a written, step-by-step plan.",
    price: "$100",
    priceNote: "per hour",
    image: consultImg,
    imageAlt: "Video consultation on a laptop",
  },
  {
    title: "Grok AI chatbot",
    topic: "Grok AI chatbot",
    description: "An AI assistant powered by Grok that answers your customers 24/7 on your website or WhatsApp and sends new leads straight to you.",
    price: "$595",
    priceNote: "setup · $49 per month",
    image: aiBotImg,
    imageAlt: "AI chatbot answering a customer on a phone",
  },
  {
    title: "Online course",
    topic: "Online course",
    description: "Learn to build your own website and run your own social media marketing.",
    price: "$215",
    priceNote: "full course",
    image: courseImg,
    imageAlt: "Online course modules on a laptop",
    featured: true,
  },
];

export type Package = {
  tier: string;
  name: string;
  price: string;
  monthly: string;
  monthlyName: string;
  // What the monthly fee pays for, in plain words.
  monthlyIncludes: string[];
  // One-time setup items (paid with the setup price). `null` = not included.
  setup: [label: string, value: string | null][];
  // "Compare with buying separately": the same items at their standalone prices (from the services
  // above), in US dollars. Items without a standalone price are left out, so the real separate
  // price is at least this. The savings shown on the card are worked out from these numbers.
  separately: { setup: [label: string, price: number][]; monthly: [label: string, price: number][] };
  popular?: boolean;
};

// Shown under the packages. Matches section 2 of the client service agreement.
export const monthlyTerms = "Monthly plans start after launch, are paid in advance and run month to month: cancel any time with 30 days' notice.";

// Shown above the packages: why a package can cost less than a website on its own.
export const packagesExplainer = {
  title: "Why is a package cheaper than a website on its own?",
  text: "A website on its own starts at $1,500 for up to 5 pages. The Basic package has a 1-page website, and in every package I set up your website, logo and Google in one go while you stay on a monthly plan. That's why a package costs less than the same services bought one by one.",
};

export const packages: Package[] = [
  {
    tier: "Basic",
    name: "Basic package",
    price: "$1,695",
    monthly: "$79",
    monthlyName: "Website care",
    monthlyIncludes: [
      "Hosting with SSL security (the padlock)",
      "Daily backups and security updates",
      "Uptime monitoring: I fix problems if your site goes down",
      "Up to 30 minutes of small text or photo changes",
      "Email & WhatsApp support, reply within 24 hours",
    ],
    setup: [
      ["Website design", "1 page"],
      ["Branding & logo", "Simple logo"],
      ["SEO & Google", "Google Business Profile"],
      ["1-on-1 consultation", "1 session"],
      ["Social media setup", null],
      ["Meta & Google Ads setup", null],
      ["Online course", null],
    ],
    separately: {
      setup: [["Website design (on its own, from)", 1500], ["Simple logo (branding, from)", 650], ["1-on-1 consultation", 100]],
      monthly: [["Website care", 79]],
    },
  },
  {
    tier: "Standard",
    name: "Standard package",
    price: "$2,495",
    monthly: "$575",
    monthlyName: "Website care + social media",
    popular: true,
    monthlyIncludes: [
      "Everything in Website care",
      "12 posts + 8 stories on Instagram & Facebook, planned, designed and scheduled",
      "Up to 1 hour of website changes",
      "One 1-on-1 consultation",
      "Monthly report: what worked and what's next",
    ],
    setup: [
      ["Website design", "Up to 6 pages + blog"],
      ["Branding & logo", "Logo + brand guide"],
      ["SEO & Google", "Local SEO setup"],
      ["Meta & Google Ads setup", "First campaign"],
      ["Social media setup", "Profiles + content plan"],
      ["Online course", "1 seat"],
      ["1-on-1 consultation", "Kickoff session"],
    ],
    separately: {
      setup: [["Website design (from)", 1500], ["Logo + brand guide (from)", 650], ["Local SEO setup", 395], ["Online course, 1 seat", 215], ["Kickoff consultation", 100]],
      monthly: [["Website care", 79], ["Social media marketing", 550], ["1-on-1 consultation", 100]],
    },
  },
  {
    tier: "Pro",
    name: "Pro package",
    price: "$3,450",
    monthly: "$1,095",
    monthlyName: "Full growth",
    monthlyIncludes: [
      "Everything in Standard",
      "20 posts + 12 stories + reels on Instagram, Facebook & TikTok",
      "Meta & Google Ads management (your ad budget is paid separately, plus 15% of ad spend)",
      "Ongoing SEO with a monthly report",
      "Unlimited 1-on-1 consultations during working hours",
      "Up to 2 hours of website changes",
      "Priority support: reply the same working day",
    ],
    setup: [
      ["Website design", "Unlimited pages + webshop"],
      ["Branding & logo", "Full branding"],
      ["SEO & Google", "Full local SEO setup"],
      ["Meta & Google Ads setup", "Campaigns + tracking"],
      ["Social media setup", "Profiles + content plan"],
      ["Online course", "2 seats"],
      ["1-on-1 consultation", "Kickoff session"],
    ],
    separately: {
      setup: [["Website design (from)", 1500], ["Full branding (from)", 650], ["Full local SEO setup", 395], ["Online course, 2 seats", 430], ["Kickoff consultation", 100]],
      monthly: [["Website care", 79], ["Social media marketing", 550], ["Meta & Google Ads management", 350], ["Ongoing SEO", 150], ["1-on-1 consultations", 100]],
    },
  },
];

export const processSteps = [
  { title: "Free consultation", text: "30 minutes by video call, WhatsApp or in person. Book it online in a minute. I listen to what your business really needs." },
  { title: "Plan & quote", text: "You get a written quote with a fixed price, timeline and exactly what's included." },
  { title: "Build & review", text: "You see the design before launch. Two rounds of changes included." },
  { title: "Launch & grow", text: "We go live, measure what works and keep improving every month." },
];

export const contactTopics = [
  "Website design",
  "Social media marketing",
  "Ads (Meta / Google)",
  "Branding or logo",
  "SEO / Google",
  "Grok AI chatbot",
  "1-on-1 consultation",
  "Online course",
  "Basic package",
  "Standard package",
  "Pro package",
  "Something else",
];

// Portfolio: websites you built, shown in the "Selected work" section on the homepage.
// To add one: put a desktop screenshot (1600×1000) and a phone screenshot (600 wide) in
// src/assets/portfolio/, import them at the top of this file, and add an entry below.
export type Project = {
  name: string;
  url: string;
  label: string; // the address as shown on the button
  category: string;
  role: string; // what you did
  description: string;
  features: string[];
  desktop: StaticImageData;
  mobile: StaticImageData;
};

export const portfolio: Project[] = [
  {
    name: "Advenza Experience",
    url: "https://www.goadvenza.com/",
    label: "goadvenza.com",
    category: "Private transport · Aruba",
    role: "Website design & development",
    description:
      "A bold, cinematic website for a private transport company in Aruba: VIP rides, airport transfers, island tours and nights out, built to turn visitors into bookings.",
    features: [
      "Fleet overview with rates and packages per vehicle",
      "Book a ride in 60 seconds",
      "WhatsApp button on every page",
      "Mobile-first, fast and dark-themed to match the brand",
    ],
    desktop: advenzaDesktop,
    mobile: advenzaMobile,
  },
  {
    name: "Jeep Aruba by Chance",
    url: "https://www.jeeparubabychance.com/",
    label: "jeeparubabychance.com",
    category: "Jeep & car rental · Aruba",
    role: "Website design & development",
    description:
      "A bright, sunny website for a Jeep and car rental company in Aruba, with free delivery to hotels, the airport and the cruise port, and a booking form that takes about two minutes.",
    features: [
      "Book a Jeep online in about 2 minutes",
      "Fleet of Jeeps and cars, with insurance options",
      "In 4 languages: English, Spanish, Dutch and Papiamento",
      "WhatsApp button for quick questions",
    ],
    desktop: jeepDesktop,
    mobile: jeepMobile,
  },
  {
    name: "Jaider Feliciana",
    url: "https://jaiderfeliciana.com/",
    label: "jaiderfeliciana.com",
    category: "Our own website · Aruba",
    role: "Design, development & business dashboard",
    description:
      "The website you're on right now, built from scratch. Behind it runs a private dashboard we use every day to manage clients, bookings, payments and reviews. We can build the same for your business.",
    features: [
      "Smooth scroll animations and a 3D globe",
      "Online booking for consultations",
      "Client agreements signed online",
      "Private admin panel: clients, payments, tasks and reviews",
    ],
    desktop: jaiderDesktop,
    mobile: jaiderMobile,
  },
];

// Client logos for the "Trusted by" strip under the photos on the homepage.
// Only list real clients (with their OK to show their logo). To add one: put a logo with a
// transparent background in src/assets/clients/, import it at the top of this file, add it here.
export type ClientLogo = { name: string; url: string; logo: StaticImageData };

export const clientLogos: ClientLogo[] = [
  { name: "Advenza Experience", url: "https://www.goadvenza.com/", logo: advenzaLogo },
  { name: "Jeep Aruba by Chance", url: "https://www.jeeparubabychance.com/", logo: jeepLogo },
];

// Frequently asked questions on the homepage (also given to Google as FAQ data).
export const faqs: { q: string; a: string }[] = [
  { q: "How much does a website cost?", a: "A website on its own starts at $1,500 for up to 5 pages. The Basic package ($1,695) includes a 1-page website plus a simple logo, your Google Business Profile and a consultation. After a free consultation you get a written quote with a fixed price." },
  { q: "Why is a package cheaper than buying services one by one?", a: "In a package I set up your website, logo and Google in one go, and you stay on a monthly plan. Under each package you can see exactly what the same items would cost separately." },
  { q: "How does payment work?", a: "A 50% deposit before the work starts, and the rest before launch. Monthly plans start after launch and are paid in advance. All prices are in US dollars, excl. BBO." },
  { q: "Is there a contract for the monthly plans?", a: "Monthly plans run month to month: you can cancel any time with 30 days' notice." },
  { q: "How long does a website take?", a: "It depends on the size of the site and how quickly your texts and photos are ready. You get a timeline in your quote before we start." },
  { q: "Can I make changes to the design?", a: "Yes. You see the design before launch and two rounds of changes are included." },
  { q: "Will I own my website and logo?", a: "Yes. After full payment you receive the agreed rights to the final work. Third-party software, fonts and licensed images stay under their own licenses." },
  { q: "Can you guarantee more customers or a top spot on Google?", a: "No one can honestly guarantee that. I build your site the way Google likes (fast, mobile-friendly, clear titles), set up your Google Business Profile, and show you every month what's working." },
  { q: "How do we get started?", a: "Book a free 30-minute consultation by video call, WhatsApp or in person. We talk about what your business needs, and you get a written quote afterwards." },
];
