import type {
  CountdownConfig,
  Guest,
  MarketplaceCard,
  NavLink,
  SocialChannel,
  SponsorChannel,
  VenueFeature,
} from "../types";

/**
 * ---------------------------------------------------------------------------
 * Single source of truth for all page content.
 * Edit text/links/images HERE — the markup in src/lib/render.ts picks it up.
 * (In the original file every card was hand-written HTML; here each section
 * is a typed array, so adding a card/guest/social is a one-entry change.)
 * ---------------------------------------------------------------------------
 */

/** Assembled at runtime: some proxies rewrite literal addresses in served
 * HTML/JS to "[email protected]". The full address therefore never appears
 * as one literal in served code — static spots in index.html use split
 * text fragments + a small inline script instead (see index.html). */
export const EMAIL_ADDRESS: string = ["krevo.team", "gmail.com"].join("@");

export const LINKS = {
  unstop:
    "https://unstop.com/competitions/krevo-techfest-biggest-techfest-of-gorakhpur-deen-dayal-upadhyaya-gorakhpur-university-1831611",
  whatsappCommunity:
    "https://chat.whatsapp.com/KJTHNV2FKCgFRQ7WRBBg92?s=cl&p=a&iam=2",
  whatsappDirect: "https://wa.me/message/2YHSORAX5J4TB1",
  email: `mailto:${EMAIL_ADDRESS}`,
  emailDisplay: EMAIL_ADDRESS,
  phone: "tel:+918765803997",
  phoneDisplay: "+91 8765803997",
} as const;

export const IMAGES = {
  krevoLogo: "/krevo-logo.png",
  dduLogo:
    "/images/ddu-logo.png",
  dduGate:
    "/images/ddu-gate.png",
} as const;

/** Countdown target: 26 November, 9:00 AM IST. Rolls to the next year
 * automatically if that date has passed (see src/lib/countdown.ts). */
export const EVENT_COUNTDOWN: CountdownConfig = {
  month: 12,
  day: 23,
  hour: 23,
  minute: 59,
  timeZone: "Asia/Kolkata",
  utcOffset: "+05:30",
};

export const NAV_LINKS: NavLink[] = [
  { label: "Home", href: "#hero-nexus" },
  { label: "Marketplace", href: "#innovation-marketplace" },
  { label: "Special Guests", href: "#chief-guests" },
  { label: "Venue", href: "#venue-partner" },
  { label: "Community", href: "#social-hub" },
  { label: "Sponsor Us", href: "#sponsor-desk" },
];

/** Labels used by the mobile drawer (original page used longer labels there). */
export const MOBILE_NAV_LINKS: NavLink[] = [
  { label: "Home", href: "#hero-nexus" },
  { label: "Innovation Marketplace", href: "#innovation-marketplace" },
  { label: "Special Chief Guests", href: "#chief-guests" },
  { label: "Venue (DDU)", href: "#venue-partner" },
  { label: "Community Network", href: "#social-hub" },
  { label: "Sponsor TechFest", href: "#sponsor-desk" },
];

export const MARKETPLACE_CARDS: MarketplaceCard[] = [
  {
    id: "open-eligibility",
    number: "01",
    title: "Open Eligibility",
    description:
      "Open to student innovators nationwide enrolled in undergraduate or graduate programs across technical institutions and universities.",
    footerLabel: "Nationwide Colleges",
    icon: "school",
    badgeClass: "bg-sky-100 text-sky-800",
    hoverBorderClass: "hover:border-sky-400",
    footerClass: "text-sky-700",
  },
  {
    id: "any-real-build",
    number: "02",
    title: "Any Real Build",
    description:
      "Showcase working software systems, robotics, IoT devices, AI applications, or physical hardware engineered for real utility.",
    footerLabel: "Software • Hardware • AI",
    icon: "devices",
    badgeClass: "bg-emerald-100 text-emerald-800",
    hoverBorderClass: "hover:border-emerald-400",
    footerClass: "text-emerald-700",
  },
  {
    id: "set-your-own-price",
    number: "03",
    title: "Set Your Own Price",
    description:
      "Teams autonomously set a valuation or sale tag on their builds. Demonstrate features directly to attendees, mentors, and partners.",
    footerLabel: "Valuation & Demonstrations",
    icon: "storefront",
    badgeClass: "bg-amber-100 text-amber-800",
    hoverBorderClass: "hover:border-amber-400",
    footerClass: "text-amber-700",
  },
  {
    id: "booth-pitching",
    number: "04",
    title: "Booth Pitching to Mentors & Judges",
    description:
      "Academic faculty and industry mentors walk the floor to review each installation, experience live demos, inspect architecture, and give on-the-spot feedback.",
    footerLabel: "",
    icon: "fact_check",
    badgeClass: "bg-indigo-100 text-indigo-800",
    hoverBorderClass: "hover:border-indigo-400",
    footerClass: "text-indigo-700",
    wide: true,
    sideNote: {
      icon: "fact_check",
      title: "Live Stall Evaluation",
      text: "Structured evaluation assessing technical execution, design, problem solving, and presentation.",
    },
  },
  {
    id: "prize-ceremony",
    number: "05",
    title: "Evening Prize Ceremony",
    description:
      "Conclude the day with a formal evening awards ceremony recognizing top technical achievements in the presence of distinguished guests.",
    footerLabel: "Awards & Recognition",
    icon: "emoji_events",
    badgeClass:
      "bg-gradient-to-r from-sky-600 via-indigo-600 to-purple-600 text-white shadow-md",
    hoverBorderClass: "hover:border-indigo-400",
    footerClass: "text-indigo-700",
    surfaceClass:
      "bg-gradient-to-br from-indigo-50 via-white to-sky-50 border-indigo-200 shadow-md",
  },
];

/** Order matters — same priority order as the original page. */
export const GUESTS: Guest[] = [
  {
    name: "Ravi Kishan",
    role: "Honorable Member of Parliament, Gorakhpur",
    bio: "Member of Parliament and cultural icon, supporting youth empowerment, skills development, and scientific exploration for students in Gorakhpur and beyond.",
    image:
      "/images/guest-ravi-kishan.png",
    imageAlt: "Ravi Kishan, Honorable Member of Parliament",
    badge: "Chief Guest",
    badgeClass: "bg-amber-500",
    borderClass: "border-amber-300",
    roleClass: "text-amber-700",
    imageFit: "cover",
    imageThemeClass: "bg-slate-100",
  },
  {
    name: "Prof. K.P. Singh",
    role: "Honorable Vice-Chancellor, D.D.U. Gorakhpur University",
    bio: "Esteemed academician guiding higher education, patronizing student research initiatives, and supporting student innovation at D.D.U. Gorakhpur University.",
    image:
      "/images/guest-kp-singh.png",
    imageAlt: "Prof. K.P. Singh, Honorable Vice-Chancellor",
    badge: "Academic Patron",
    badgeClass: "bg-purple-600",
    borderClass: "border-purple-300",
    roleClass: "text-purple-700",
    imageFit: "cover",
    imageThemeClass: "bg-slate-100",
  },
  {
    name: "Amit Bathwal",
    role: "Managing Director, Bathwal Group of Companies",
    bio: "Prominent industrialist and business mentor, encouraging regional student innovation and practical technical development across Eastern Uttar Pradesh.",
    image:
      "/images/guest-amit-bathwal.png",
    imageAlt: "Amit Bathwal, Managing Director of Bathwal Group of Companies",
    badge: "Industry Keynote",
    badgeClass: "bg-sky-600",
    borderClass: "border-sky-300",
    roleClass: "text-sky-700",
    imageFit: "contain",
    imageThemeClass: "bg-slate-950",
  },
];

export const VENUE_FEATURES: VenueFeature[] = [
  {
    icon: "store",
    iconClass: "text-sky-700",
    title: "Spacious Expo Lawns",
    text: "Dedicated zones for project demonstration stalls and exhibits.",
  },
  {
    icon: "bolt",
    iconClass: "text-emerald-700",
    title: "Power & Network Support",
    text: "Continuous electrical supply and networking for live projects.",
  },
  {
    icon: "podium",
    iconClass: "text-purple-700",
    title: "Main Auditorium",
    text: "High-capacity hall for keynote talks and awards ceremony.",
  },
  {
    icon: "near_me",
    iconClass: "text-amber-700",
    title: "Centrally Located",
    text: "Easy transit from Gorakhpur Junction and Airport.",
  },
];

export const SOCIALS: SocialChannel[] = [
  {
    platform: "Instagram",
    handle: "@krevo_tech",
    blurb: "Updates, announcements, and team reels.",
    href: "https://www.instagram.com/krevo_tech/",
    ctaLabel: "Follow Us",
    gradientClass: "from-amber-500 via-pink-600 to-purple-600",
    iconPath:
      "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.13-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z",
    accentClass: "text-pink-600",
  },
  {
    platform: "YouTube",
    handle: "@Krevo_team",
    blurb: "Highlights, team interviews, and project demos.",
    href: "https://www.youtube.com/@Krevo_team",
    ctaLabel: "Subscribe",
    gradientClass: "from-red-600 to-rose-500",
    iconPath:
      "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
    accentClass: "text-red-600",
  },
  {
    platform: "LinkedIn",
    handle: "@krevo-team",
    blurb: "Professional updates and partner collaborations.",
    href: "https://www.linkedin.com/company/krevo-team/",
    ctaLabel: "Connect",
    gradientClass: "from-sky-700 to-indigo-600",
    iconPath:
      "M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z",
    accentClass: "text-sky-700",
  },
  {
    platform: "Facebook",
    handle: "KREVO Official",
    blurb: "Community updates and public announcements.",
    href: "https://www.facebook.com/profile.php?id=61596366824356",
    ctaLabel: "Visit Page",
    gradientClass: "from-blue-800 to-indigo-600",
    iconPath:
      "M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.325v-21.35c0-.732-.593-1.325-1.325-1.325z",
    accentClass: "text-indigo-700",
  },
];

export const SPONSOR_CHANNELS: SponsorChannel[] = [
  {
    title: "WhatsApp Direct",
    subtitle: "Direct Chat with Team",
    href: LINKS.whatsappDirect,
    external: true,
    surfaceClass: "bg-emerald-50 border-emerald-300 hover:border-emerald-500",
    iconBoxClass: "bg-emerald-600",
    icon: "chat",
    ctaLabel: "Start Direct Chat",
    ctaClass: "bg-emerald-600",
    ctaIcon: "open_in_new",
  },
  {
    title: "Email",
    subtitle: LINKS.emailDisplay,
    href: LINKS.email,
    external: false,
    surfaceClass: "bg-sky-50 border-sky-300 hover:border-sky-500",
    iconBoxClass: "bg-sky-600",
    icon: "mail",
    ctaLabel: "Send Mail",
    ctaClass: "bg-sky-600",
    ctaIcon: "send",
  },
  {
    title: "Phone",
    subtitle: LINKS.phoneDisplay,
    href: LINKS.phone,
    external: false,
    surfaceClass: "bg-indigo-50 border-indigo-300 hover:border-indigo-500",
    iconBoxClass: "bg-indigo-600",
    icon: "call",
    ctaLabel: "Call Us",
    ctaClass: "bg-indigo-600",
    ctaIcon: "phone_in_talk",
  },
];

export const MARQUEE_ITEMS: string[] = [
  "⚡ KREVO TECHFEST 2026",
  "• VENUE: D.D.U. GORAKHPUR UNIVERSITY",
  "• REGISTER NOW ON UNSTOP",
  "• HARDWARE • SOFTWARE • ROBOTICS • AI",
  "• NATIONAL STUDENT INNOVATORS",
  "• LIVE DEMOS & CASH PRIZES",
];
