"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  IconArrowRight,
  IconArrowUpRight,
  IconBolt,
  IconChartBar,
  IconCheck,
  IconCode,
  IconLock,
  IconMenu2,
  IconMinus,
  IconPalette,
  IconPlus,
  IconQuote,
  IconWorld,
  IconX,
} from "@tabler/icons-react";
import Marquee from "react-fast-marquee";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { cn } from "@/lib/utils";
import {
  MediumSvg,
  PagebuildMark,
  PagebuildWordmark,
  ProductHuntSvg,
  XPlatformSvg,
} from "@/components/jingle-icons";

/* -------------------------------------------------------------------------- */
/*                                    Data                                    */
/* -------------------------------------------------------------------------- */

const ASSET = "/images/landing-v2";
const EASE = [0.22, 1, 0.36, 1];

const NAV_LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#testimonials", label: "Testimonials" },
  { href: "#faq", label: "FAQ" },
];

const AVATARS = [
  "/images/avatars/nikita.webp",
  "/images/avatars/merlo.webp",
  "/images/avatars/tiange.webp",
  "/images/avatars/leo.jpeg",
];

const STEPS = [
  {
    step: "Step 1",
    title: "Claim your link",
    description:
      "Grab pagebuild.me/yourname in seconds — or bring your own custom domain.",
    img: `${ASSET}/step-claim.jpg`,
  },
  {
    step: "Step 2",
    title: "Pick a theme & build",
    description:
      "Choose from 5 crafted themes and drag in projects, publications, skills and CV.",
    img: `${ASSET}/step-theme.jpg`,
  },
  {
    step: "Step 3",
    title: "Publish & share",
    description:
      "Go live instantly with SEO, responsive layouts and analytics built in.",
    img: `${ASSET}/step-publish.jpg`,
  },
];

const SHOWCASE = [
  {
    title: "Visual builder",
    description: "Drag and drop sections, code blocks and embeds — no code needed.",
    img: `${ASSET}/feature-builder.jpg`,
  },
  {
    title: "Real-time analytics",
    description: "See who visits, where they come from and what they click.",
    img: `${ASSET}/feature-analytics.jpg`,
  },
  {
    title: "Multiple themes",
    description: "Switch between handcrafted themes without losing content.",
    img: `${ASSET}/feature-themes.jpg`,
  },
  {
    title: "Custom domains",
    description: "Connect your own domain with free SSL and password protection.",
    img: `${ASSET}/feature-domain.jpg`,
  },
];

const FEATURES = [
  {
    icon: IconCode,
    title: "Built for developers",
    description: "Showcase repos, code snippets and GitHub activity natively.",
  },
  {
    icon: IconPalette,
    title: "5 crafted themes",
    description: "Minimal, Spotlight, Glass, Notion and Indie — all included.",
  },
  {
    icon: IconChartBar,
    title: "Built-in analytics",
    description: "Track views, referrers and link clicks in real time.",
  },
  {
    icon: IconWorld,
    title: "Custom domains",
    description: "Use pagebuild.me/you or point your own domain in minutes.",
  },
  {
    icon: IconBolt,
    title: "SEO & ultrafast",
    description: "Server-rendered pages that load instantly and rank well.",
  },
  {
    icon: IconLock,
    title: "Password protection",
    description: "Share private portfolios with exclusive, gated access.",
  },
];

const COMPARISON = {
  others: [
    "Generic templates, not built for tech",
    "Paywalls for custom domains",
    "No code blocks or project embeds",
    "Analytics locked behind premium",
    "Closed source, vendor lock-in",
  ],
  pagebuild: [
    "Made for developers & researchers",
    "Custom domains, completely free",
    "Code blocks, repos & publications",
    "Real-time analytics included",
    "Open source & self-hostable",
  ],
};

const TESTIMONIALS = [
  {
    name: "Nikita End",
    title: "Product manager at Bloomy AI",
    content:
      "Really nice, it looks better than most of your competitors. Also, I can honestly say that you have perfect landing page.",
    platform: "Product Hunt",
    avatar: "/images/avatars/nikita.webp",
  },
  {
    name: "Germán Merlo",
    title: "Indie maker",
    content:
      "It is great to see you launching this, and it's the perfect way to showcase your personal brand! Keep up the good work!",
    platform: "Product Hunt",
    avatar: "/images/avatars/merlo.webp",
  },
  {
    name: "Tiange Ling",
    title: "CEO at Dubbing AI",
    content:
      "Congrats! Nice product. Its really important for startup founders to build their own brands. This tool helps enormously.",
    platform: "Product Hunt",
    avatar: "/images/avatars/tiange.webp",
  },
  {
    name: "Meir Davidov",
    title: "Founder at Ecomzap",
    content:
      "The fact that it provides analytics is super convenient and increases retention which is key to getting product market fits. Good job!",
    platform: "Product Hunt",
    avatar: "/images/avatars/meir.webp",
  },
  {
    name: "Bon",
    title: "Indie Maker & SaaS Founder",
    content:
      "This is the first bio tool I've used! It's incredibly beautiful, and I also love the name of this product.",
    platform: "Product Hunt",
    avatar: "/images/avatars/bon.webp",
  },
  {
    name: "Victor Zhang",
    title: "Founder of MyMap.AI",
    content: "Great name & Great project! Most of all, great job!",
    platform: "Product Hunt",
    avatar: "/images/avatars/victor.webp",
  },
  {
    name: "Shane Yan",
    title: "Product owner of Codebay",
    content:
      "🥳 Super impressed by Pagebuild. The UI design is sleek and easy to use. Love it! Plus, it’s super handy. Big thumbs up!",
    platform: "Product Hunt",
    avatar: "/images/avatars/shane.webp",
  },
  {
    name: "Mushfiq Sajib",
    title: "AI Enthusiast",
    content:
      "Leveraging Pagebuild for a centralized portfolio is a smart move. Your success story speaks volumes about innovation in digital product sales.",
    platform: "X",
    avatar: "/images/avatars/mushfiq.jpeg",
  },
  {
    name: "Farhan",
    title: "Founder of The AI Pro Max",
    content:
      "Pagebuild sounds like a fantastic platform for creators. Simplifying the process of showcasing products without the need for a website is a game-changer.",
    platform: "X",
    avatar: "/images/avatars/farhan.jpeg",
  },
  {
    name: "Andy Cheung",
    title: "Data analyst & Creator",
    content:
      "I think Pagebuild is a great product, It addresses a existing problem for digital creators and offers a unique solution compared to other services.",
    platform: "Medium",
    avatar: "/images/avatars/andy.jpeg",
  },
];

const FEATURED_TESTIMONIAL = {
  quote:
    "We always believe indie hackers can create high quality products which usually require a team to work on. Great launch! Looking forward to all the amazing potential we will witness together.",
  name: "Yucheng L",
  title: "ex-CTO & Investor of Sequoia-led startup",
  avatar: "/images/avatars/yucheng.jpeg",
};

const FAQ_ITEMS = [
  {
    question: "Is Pagebuild free and open source?",
    answer:
      "Yes! Pagebuild is completely free and open source. Every feature — all 5 themes, the visual builder, custom domains, analytics, and password protection — is included out of the box.",
  },
  {
    question: "Can I self-host Pagebuild?",
    answer:
      "Absolutely. You can deploy your own instance on Vercel or any Node.js host with MongoDB and Cloudflare R2.",
  },
  {
    question: "Can I connect a custom domain?",
    answer:
      "Yes! Point a CNAME record from your domain to Pagebuild and verify it in your dashboard under Domains.",
  },
  {
    question: "Can I customize my portfolio theme?",
    answer:
      "Yes, choose from 5 built-in themes or use the drag-and-drop visual builder to create your own layout with custom sections and code blocks.",
  },
  {
    question: "Is it mobile-friendly and responsive?",
    answer:
      "Every theme and block automatically adapts to desktops, tablets and phones — no extra work required.",
  },
  {
    question: "Is my data secure?",
    answer:
      "Absolutely. We take data security very seriously and use industry-standard practices to ensure your information is safe.",
  },
];

/* -------------------------------------------------------------------------- */
/*                              Motion primitives                             */
/* -------------------------------------------------------------------------- */

function Reveal({ children, className, delay = 0, y = 40, x = 0, blur = true, amount = 0.3 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y, x, filter: blur ? "blur(10px)" : "blur(0px)" }}
      whileInView={{ opacity: 1, y: 0, x: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.9, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function SplitWords({ text, className, delay = 0, as: Tag = "h2" }) {
  const MotionTag = motion[Tag];
  return (
    <MotionTag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.5 }}
      transition={{ staggerChildren: 0.06, delayChildren: delay }}
    >
      {text.split(" ").map((word, i) => (
        <motion.span
          key={`${word}-${i}`}
          className="inline-block"
          variants={{
            hidden: { opacity: 0, y: 24, filter: "blur(8px)" },
            show: {
              opacity: 1,
              y: 0,
              filter: "blur(0px)",
              transition: { duration: 0.7, ease: EASE },
            },
          }}
        >
          {word}
          {"\u00A0"}
        </motion.span>
      ))}
    </MotionTag>
  );
}

function CountUp({ to, prefix = "", suffix = "", decimals = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, to, {
      duration: 1.8,
      ease: EASE,
      onUpdate: (v) => setValue(v),
    });
    return () => controls.stop();
  }, [inView, to]);

  return (
    <span ref={ref}>
      {prefix}
      {value.toFixed(decimals)}
      {suffix}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 UI pieces                                  */
/* -------------------------------------------------------------------------- */

function Eyebrow({ children, className }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium tracking-wide text-neutral-300",
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-[#8CFF2F] shadow-[0_0_10px_#8CFF2F]" />
      {children}
    </span>
  );
}

function PrimaryButton({ href, children, className, external }) {
  const cls = cn(
    "group inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_8px_30px_rgba(255,255,255,0.12)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-neutral-200",
    className
  );
  const inner = (
    <>
      <span>{children}</span>
      <IconArrowRight
        size={16}
        className="transition-transform duration-300 group-hover:translate-x-0.5"
      />
    </>
  );
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}

function SecondaryButton({ href, children, className, external }) {
  const cls = cn(
    "inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-white transition-colors duration-300 hover:bg-white/10",
    className
  );
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

function SectionHeading({ eyebrow, title, description, className, align = "center" }) {
  return (
    <div
      className={cn(
        "flex flex-col gap-5",
        align === "center" ? "items-center text-center" : "items-start text-left",
        className
      )}
    >
      {eyebrow && (
        <Reveal y={16}>
          <Eyebrow>{eyebrow}</Eyebrow>
        </Reveal>
      )}
      <SplitWords
        text={title}
        className="max-w-3xl font-heading text-3xl font-semibold leading-[1.1] tracking-tight text-white md:text-5xl"
      />
      {description && (
        <Reveal delay={0.15} y={20}>
          <p className="max-w-xl text-base text-neutral-400 md:text-lg">{description}</p>
        </Reveal>
      )}
    </div>
  );
}

function PlatformIcon({ platform }) {
  switch (platform) {
    case "X":
      return <XPlatformSvg className="h-4 w-4 fill-neutral-400" />;
    case "Product Hunt":
      return <ProductHuntSvg className="h-4 w-4" />;
    case "Medium":
      return <MediumSvg className="h-4 w-4 fill-neutral-400" />;
    default:
      return null;
  }
}

function TestimonialCard({ t }) {
  return (
    <div className="mx-2 flex h-full w-[285px] flex-col justify-between gap-5 rounded-3xl border border-white/[0.06] bg-[#0D0D0D] p-5 transition-colors duration-300 hover:border-white/15 sm:mx-3 sm:w-[340px] sm:gap-6 sm:p-6">
      <div className="flex flex-col gap-4">
        <IconQuote size={22} className="text-[#8CFF2F]" />
        <p className="text-sm leading-relaxed text-neutral-300 sm:text-[15px]">{t.content}</p>
      </div>
      <div className="flex items-center gap-3">
        <Image
          src={t.avatar}
          width={40}
          height={40}
          alt={t.name}
          className="h-10 w-10 shrink-0 rounded-full object-cover"
        />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-white">{t.name}</div>
          <div className="truncate text-xs text-neutral-500">{t.title}</div>
        </div>
        <PlatformIcon platform={t.platform} />
      </div>
    </div>
  );
}

function FaqItem({ item, index, open, onToggle }) {
  return (
    <div
      className={cn(
        "rounded-2xl border bg-[#0D0D0D] transition-colors duration-300",
        open ? "border-white/15" : "border-white/[0.06] hover:border-white/10"
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center gap-3.5 px-4 py-4 text-left sm:gap-5 sm:px-6 sm:py-5"
        aria-expanded={open}
      >
        <span className="shrink-0 font-mono text-xs text-neutral-500 sm:text-sm">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="flex-1 text-[15px] font-medium text-white sm:text-base md:text-lg">
          {item.question}
        </span>
        <span
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors duration-300",
            open ? "bg-white text-black" : "bg-white/5 text-white"
          )}
        >
          {open ? <IconMinus size={16} /> : <IconPlus size={16} />}
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="overflow-hidden"
          >
            <p className="px-4 pb-5 pl-11 text-sm leading-relaxed text-neutral-400 sm:px-6 sm:pb-6 sm:pl-[3.75rem] sm:text-[15px]">
              {item.answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                Landing page                                */
/* -------------------------------------------------------------------------- */

export function LandingPage() {
  const router = useRouter();
  const { status } = useSession();
  const isLoggedIn = status === "authenticated";
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [openFaq, setOpenFaq] = useState(0);

  const heroMockupRef = useRef(null);
  const scrollAnimRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroMockupRef,
    offset: ["start end", "end end"],
  });
  const rawRotateX = useTransform(scrollYProgress, [0, 1], [30, 0]);
  const rawScale = useTransform(scrollYProgress, [0, 1], [1.2, 1]);
  const mockRotateX = useSpring(rawRotateX, {
    stiffness: 1000,
    damping: 100,
    mass: 1,
  });
  const mockScale = useSpring(rawScale, {
    stiffness: 1000,
    damping: 100,
    mass: 1,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNavClick = (e, href) => {
    if (!href?.startsWith("#")) return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    setMobileOpen(false);
    scrollAnimRef.current?.stop();
    const targetTop = Math.max(
      0,
      target.getBoundingClientRect().top + window.scrollY - 80
    );
    scrollAnimRef.current = animate(window.scrollY, targetTop, {
      duration: 0.85,
      ease: EASE,
      onUpdate: (v) => window.scrollTo(0, v),
    });
    window.history.replaceState(null, "", href);
  };

  const handleClaimSubmit = (e) => {
    e.preventDefault();
    const cleaned = username.trim().replace(/[^a-zA-Z0-9_-]/g, "");
    router.push(cleaned ? `/signup?domain=${encodeURIComponent(cleaned)}` : "/signup");
  };

  const half = Math.ceil(TESTIMONIALS.length / 2);

  return (
    <div className="dark min-h-screen overflow-x-clip bg-black font-sans text-white antialiased selection:bg-[#8CFF2F] selection:text-black">
      {/* ------------------------------ Navbar ------------------------------ */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EASE }}
        className="fixed inset-x-0 top-0 z-[100] px-4 pt-4"
      >
        <div
          className={cn(
            "mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full border px-3 pl-5 transition-all duration-500",
            scrolled
              ? "border-white/10 bg-[#0D0D0D]/75 shadow-[0_8px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl"
              : "border-transparent bg-transparent"
          )}
        >
          <Link href="/" aria-label="Pagebuild home">
            <PagebuildWordmark className="h-[26px]" />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={(e) => handleNavClick(e, l.href)}
                className="rounded-full px-4 py-2 text-sm font-medium text-neutral-200 transition-colors hover:bg-white/5 hover:text-white"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            {isLoggedIn ? (
              <Link
                href="/dashboard"
                className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-neutral-200"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-full px-4 py-2 text-sm font-medium text-neutral-300 transition hover:text-white"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-neutral-200"
                >
                  Get started free
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 lg:hidden"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <IconX size={18} /> : <IconMenu2 size={18} />}
          </button>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
              transition={{ duration: 0.3, ease: EASE }}
              className="mx-auto mt-2 flex max-w-6xl flex-col gap-1 rounded-3xl border border-white/10 bg-[#0D0D0D]/95 p-3 backdrop-blur-xl lg:hidden"
            >
              {NAV_LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={(e) => handleNavClick(e, l.href)}
                  className="rounded-2xl px-4 py-3 text-sm text-neutral-300 hover:bg-white/5"
                >
                  {l.label}
                </a>
              ))}
              <div className="mt-2 flex flex-col gap-2">
                {isLoggedIn ? (
                  <Link
                    href="/dashboard"
                    className="rounded-full bg-white px-5 py-3 text-center text-sm font-semibold text-black"
                  >
                    Dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="rounded-full border border-white/10 px-5 py-3 text-center text-sm font-semibold text-white"
                    >
                      Log in
                    </Link>
                    <Link
                      href="/signup"
                      className="rounded-full bg-white px-5 py-3 text-center text-sm font-semibold text-black"
                    >
                      Get started free
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* ------------------------------- Hero ------------------------------- */}
      <section className="relative isolate bg-black px-4 pt-28 sm:px-5 sm:pt-36 md:pt-44">
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <motion.h1
            className="font-heading text-[2.15rem] font-semibold leading-[1.08] tracking-tight text-white sm:text-6xl sm:leading-[1.05] md:text-7xl"
            initial="hidden"
            animate="show"
            transition={{ staggerChildren: 0.07, delayChildren: 0.2 }}
          >
            {["Your", "portfolio,", "built", "with"].map((w, i) => (
              <motion.span
                key={i}
                className="inline-block"
                variants={{
                  hidden: { opacity: 0, y: 30, filter: "blur(10px)" },
                  show: {
                    opacity: 1,
                    y: 0,
                    filter: "blur(0px)",
                    transition: { duration: 0.8, ease: EASE },
                  },
                }}
              >
                {w}&nbsp;
              </motion.span>
            ))}
            <br className="hidden sm:block" />
            {["clarity", "—", "in", "minutes"].map((w, i) => (
              <motion.span
                key={`b-${i}`}
                className={cn(
                  "inline-block",
                  i === 0 && "bg-gradient-to-b from-white to-neutral-500 bg-clip-text text-transparent"
                )}
                variants={{
                  hidden: { opacity: 0, y: 30, filter: "blur(10px)" },
                  show: {
                    opacity: 1,
                    y: 0,
                    filter: "blur(0px)",
                    transition: { duration: 0.8, ease: EASE },
                  },
                }}
              >
                {w}&nbsp;
              </motion.span>
            ))}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.8, delay: 0.6, ease: EASE }}
            className="mt-6 max-w-xl text-base text-neutral-400 md:text-lg"
          >
            Showcase your engineering projects, publications, skills and CV — all in
            one beautiful page you actually own.
          </motion.p>

          <motion.form
            initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.8, delay: 0.75, ease: EASE }}
            onSubmit={handleClaimSubmit}
            className="mt-8 flex w-full max-w-md items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] p-1.5 pl-4 backdrop-blur-sm transition-colors focus-within:border-white/25 sm:mt-10 sm:gap-2 sm:pl-5"
          >
            <span className="shrink-0 text-sm font-medium text-neutral-400 sm:text-base">
              pagebuild.me/
            </span>
            <input
              type="text"
              name="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="yourname"
              aria-label="Choose your username"
              className="min-w-0 flex-1 bg-transparent text-base font-medium text-white placeholder:text-neutral-600 focus:outline-none"
            />
            <button
              type="submit"
              className="group inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-neutral-200 sm:px-5"
            >
              <span className="hidden sm:inline">Get started free</span>
              <IconArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </button>
          </motion.form>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.9, ease: EASE }}
            className="mt-7 flex flex-col items-center justify-center gap-2.5 sm:mt-8 sm:flex-row sm:gap-3"
          >
            <div className="flex shrink-0 -space-x-2.5">
              {AVATARS.map((a) => (
                <Image
                  key={a}
                  src={a}
                  width={32}
                  height={32}
                  alt="Pagebuild user"
                  className="h-8 w-8 shrink-0 rounded-full border-2 border-black object-cover"
                />
              ))}
            </div>
            <p className="max-w-[280px] text-center text-xs leading-relaxed text-neutral-400 sm:max-w-none sm:text-left sm:text-sm">
              Loved by <span className="font-semibold text-white">thousands</span> of
              developers &amp; researchers
            </p>
          </motion.div>
        </div>

        {/* Hero device — 1:1 Clario appear + onInView 3D perspective & bezel */}
        <div ref={heroMockupRef} className="mx-auto mt-10 w-full max-w-[1000px] sm:mt-14 md:mt-16">
          <motion.div
            initial={{ opacity: 0.001, y: 150, transformPerspective: 1200 }}
            animate={{ opacity: 1, y: 0, transformPerspective: 1200 }}
            transition={{
              type: "spring",
              stiffness: 500,
              damping: 100,
              mass: 3,
              delay: 0.6,
            }}
            className="will-change-transform"
          >
            <motion.div
              style={{
                transformPerspective: 1200,
                rotateX: mockRotateX,
                scale: mockScale,
              }}
              className="relative aspect-[16/10] w-full will-change-transform sm:aspect-[5/3]"
            >
              {/* Top behind-bezel lime glow (`framer-vaznu5`) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-2 z-[1] h-[53px] w-[211px] -translate-x-1/2 rounded-full bg-[#8CFF2F] blur-[50px] md:top-0 md:w-[285px]"
              />

              {/* Outer bezel with Clario bottom fade mask (`framer-1qwmqn4`) */}
              <div className="relative z-[2] h-full w-full rounded-[20px] border border-white/[0.05] bg-[#0D0D0D] p-[5px] backdrop-blur-[2px] [mask-image:linear-gradient(0deg,rgba(0,0,0,0)_0%,rgba(0,0,0,1)_98%)] [-webkit-mask-image:linear-gradient(0deg,rgba(0,0,0,0)_0%,rgba(0,0,0,1)_98%)] md:rounded-[30px] md:p-[10px]">
                {/* Top center lime gradient highlight (`framer-1spt18s`) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[32.5%] top-0 z-[3] h-px w-[35%] bg-[linear-gradient(90deg,rgba(140,255,47,0)_0%,#8CFF2F_50%,rgba(140,255,47,0)_100%)] md:left-[35%] md:w-[30%]"
                />

                {/* Inner border (`framer-1raztff`) */}
                <div className="relative h-full w-full overflow-hidden rounded-[15px] border border-white/10 p-px md:rounded-[20px]">
                  {/* Dashboard image (`framer-12zjcz5`) */}
                  <div className="relative h-full w-full overflow-hidden rounded-[14px] md:rounded-[19px]">
                    <Image
                      src={`${ASSET}/hero-dashboard.jpg`}
                      width={2064}
                      height={1246}
                      priority
                      sizes="(min-width: 1200px) 980px, 95vw"
                      alt="Pagebuild dashboard showing sidebar menu, portfolio preview, profile views chart, and top links"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* --------------------------- How it works --------------------------- */}
      <section id="how-it-works" className="scroll-mt-24 px-4 pt-20 sm:px-5 sm:pt-28 md:pt-40">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="How it works"
            title="Launch your portfolio in three simple steps"
            description="From zero to a live, professional page faster than you can update your CV."
          />
          <div className="mt-10 grid gap-5 sm:mt-16 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.12} className="h-full">
                <div className="group flex h-full flex-col overflow-hidden rounded-3xl border border-white/[0.06] bg-[#0D0D0D] transition-colors duration-500 hover:border-white/15">
                  <div className="relative aspect-square overflow-hidden">
                    <Image
                      src={s.img}
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      alt={s.title}
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="flex flex-col gap-2 border-t border-white/[0.06] p-6">
                    <span className="w-fit rounded-full bg-white/5 px-2.5 py-1 text-xs font-medium text-neutral-400">
                      {s.step}
                    </span>
                    <h3 className="mt-1 text-xl font-semibold text-white">{s.title}</h3>
                    <p className="text-sm leading-relaxed text-neutral-400">{s.description}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------- Showcase ----------------------------- */}
      <section id="features" className="scroll-mt-24 px-4 pt-20 sm:px-5 sm:pt-28 md:pt-40">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            title="See your work come alive, clearly."
            description="Pagebuild turns your projects, writing and achievements into a polished page you can share anywhere."
          />
          <div className="mt-10 grid gap-5 sm:mt-16 md:grid-cols-2">
            {SHOWCASE.map((f, i) => (
              <Reveal
                key={f.title}
                x={i % 2 === 0 ? -40 : 40}
                y={24}
                amount={0.2}
                className="h-full"
              >
                <div className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/[0.06] bg-[#0D0D0D] transition-colors duration-500 hover:border-white/15">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image
                      src={f.img}
                      fill
                      sizes="(min-width: 768px) 50vw, 100vw"
                      alt={f.title}
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0D0D0D] to-transparent" />
                  </div>
                  <div className="flex items-end justify-between gap-6 p-6 pt-2">
                    <div>
                      <h3 className="text-xl font-semibold text-white">{f.title}</h3>
                      <p className="mt-1.5 text-sm text-neutral-400">{f.description}</p>
                    </div>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 text-white transition-all duration-300 group-hover:rotate-45 group-hover:bg-white group-hover:text-black">
                      <IconArrowUpRight size={18} />
                    </span>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Stats strip */}
          <Reveal className="mt-5">
            <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-white/[0.06] bg-[#0D0D0D] p-6 sm:gap-8 sm:p-8 md:flex-row md:items-center md:p-10">
              <div className="flex flex-col gap-3 sm:gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex shrink-0 -space-x-2">
                    {AVATARS.slice(0, 3).map((a) => (
                      <Image
                        key={a}
                        src={a}
                        width={36}
                        height={36}
                        alt="Pagebuild user"
                        className="h-9 w-9 shrink-0 rounded-full border-2 border-[#0D0D0D] object-cover"
                      />
                    ))}
                  </div>
                  <span className="text-xs text-neutral-400 sm:text-sm">Trusted by tech pros worldwide</span>
                </div>
                <div className="font-heading text-4xl font-semibold tracking-tight text-white sm:text-5xl md:text-6xl">
                  <CountUp to={100} suffix="%" /> free
                </div>
                <p className="text-sm text-neutral-400 sm:text-base">
                  Every feature, every theme — no paywalls, ever.
                </p>
              </div>
              <div className="grid w-full grid-cols-3 gap-4 sm:gap-6 md:w-auto md:gap-12">
                {[
                  { to: 5, suffix: "", label: "Themes" },
                  { to: 100, suffix: "x", label: "Faster" },
                  { to: 24, suffix: "/7", label: "Online" },
                ].map((s) => (
                  <div key={s.label}>
                    <div className="font-heading text-2xl font-semibold text-white sm:text-3xl md:text-4xl">
                      <CountUp to={s.to} suffix={s.suffix} />
                    </div>
                    <div className="mt-1 text-xs text-neutral-500 sm:text-sm">{s.label}</div>
                  </div>
                ))}
              </div>
              <PrimaryButton href="/signup" className="w-full shrink-0 sm:w-auto">
                Get started
              </PrimaryButton>
            </div>
          </Reveal>
        </div>
      </section>

      {/* -------------------------- Feature grid --------------------------- */}
      <section className="px-4 pt-20 sm:px-5 sm:pt-28 md:pt-40">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="Features"
            title="Designed for clarity, built for tech careers"
          />
          <div className="mt-10 grid gap-px overflow-hidden rounded-3xl border border-white/[0.06] bg-white/[0.06] sm:mt-16 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.7, delay: (i % 3) * 0.1, ease: EASE }}
                className="group flex flex-col gap-3.5 bg-[#0A0A0A] p-6 transition-colors duration-500 hover:bg-[#101010] sm:gap-4 sm:p-8"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white transition-colors duration-500 group-hover:border-[#8CFF2F]/40 group-hover:text-[#8CFF2F]">
                  <f.icon size={20} />
                </span>
                <h3 className="text-lg font-semibold text-white">{f.title}</h3>
                <p className="text-sm leading-relaxed text-neutral-400">{f.description}</p>
              </motion.div>
            ))}
          </div>
          <Reveal className="mt-10 flex justify-center">
            <PrimaryButton href="/signup">Get started</PrimaryButton>
          </Reveal>
        </div>
      </section>

      {/* --------------------------- Comparison ---------------------------- */}
      <section className="px-4 pt-20 sm:px-5 sm:pt-28 md:pt-40">
        <div className="mx-auto max-w-5xl">
          <SectionHeading eyebrow="Why Pagebuild?" title="There’s a smarter way to show your work" />
          <div className="mt-10 grid gap-5 sm:mt-16 md:grid-cols-2">
            <Reveal x={-30} y={24}>
              <div className="h-full rounded-3xl border border-white/[0.06] bg-[#0A0A0A] p-6 sm:p-8">
                <h3 className="text-lg font-semibold text-neutral-400">Other tools</h3>
                <ul className="mt-6 flex flex-col gap-4">
                  {COMPARISON.others.map((t) => (
                    <li key={t} className="flex items-center gap-3 text-neutral-500">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/5">
                        <IconX size={13} />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
            <Reveal x={30} y={24}>
              <div className="relative h-full overflow-hidden rounded-3xl border border-white/15 bg-[#0D0D0D] p-6 sm:p-8">
                <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-[#8CFF2F]/10 blur-3xl" />
                <div className="flex items-center gap-2">
                  <PagebuildMark className="h-6 w-6 text-white" />
                  <h3 className="text-lg font-semibold text-white">Pagebuild</h3>
                </div>
                <ul className="mt-6 flex flex-col gap-4">
                  {COMPARISON.pagebuild.map((t) => (
                    <li key={t} className="flex items-center gap-3 text-white">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-black">
                        <IconCheck size={13} stroke={3} />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* -------------------------- Testimonials --------------------------- */}
      <section id="testimonials" className="scroll-mt-24 pt-20 sm:pt-28 md:pt-40">
        <div className="px-4 sm:px-5">
          <SectionHeading
            title="Loved by developers and makers"
            description="Builders across the world use Pagebuild to share their work, grow their audience and land opportunities."
          />
        </div>
        <Reveal
          className="mt-10 flex flex-col gap-4 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)] sm:mt-16 sm:gap-6 md:[mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
          blur={false}
        >
          <Marquee speed={35} pauseOnHover>
            {TESTIMONIALS.slice(0, half).map((t) => (
              <TestimonialCard key={t.name} t={t} />
            ))}
          </Marquee>
          <Marquee speed={35} direction="right" pauseOnHover>
            {TESTIMONIALS.slice(half).map((t) => (
              <TestimonialCard key={t.name} t={t} />
            ))}
          </Marquee>
        </Reveal>

        {/* Featured story */}
        <div className="mx-auto mt-6 max-w-6xl px-4 sm:px-5">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl border border-white/[0.06] bg-[#0D0D0D] p-6 sm:p-8 md:p-14">
              <div className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-[#8CFF2F]/10 blur-3xl" />
              <span className="text-sm font-medium text-neutral-500">Hear from our users</span>
              <p className="mt-4 max-w-4xl font-heading text-xl font-medium leading-snug tracking-tight text-white sm:mt-6 sm:text-2xl md:text-4xl">
                “{FEATURED_TESTIMONIAL.quote}”
              </p>
              <div className="mt-8 flex flex-col justify-between gap-6 sm:mt-10 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <Image
                    src={FEATURED_TESTIMONIAL.avatar}
                    width={48}
                    height={48}
                    alt={FEATURED_TESTIMONIAL.name}
                    className="h-12 w-12 shrink-0 rounded-full object-cover"
                  />
                  <div>
                    <div className="font-semibold text-white">{FEATURED_TESTIMONIAL.name}</div>
                    <div className="text-xs text-neutral-500 sm:text-sm">{FEATURED_TESTIMONIAL.title}</div>
                  </div>
                </div>
                <PrimaryButton href="/signup" className="w-full sm:w-auto">Start building</PrimaryButton>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------- FAQ ------------------------------- */}
      <section id="faq" className="scroll-mt-24 px-4 pt-20 sm:px-5 sm:pt-28 md:pt-40">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <SectionHeading
              align="left"
              eyebrow="FAQ"
              title="Got questions? We’ve got answers."
              description="Everything you need to know before getting started."
            />
            <Reveal delay={0.2} className="mt-8">
              <SecondaryButton href="mailto:support@pagebuild.org">Contact us</SecondaryButton>
            </Reveal>
          </div>
          <div className="flex flex-col gap-3">
            {FAQ_ITEMS.map((item, i) => (
              <Reveal key={item.question} delay={i * 0.06} y={24} amount={0.5}>
                <FaqItem
                  item={item}
                  index={i}
                  open={openFaq === i}
                  onToggle={() => setOpenFaq(openFaq === i ? -1 : i)}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------- CTA ------------------------------- */}
      <section className="px-4 pb-20 pt-20 sm:px-5 sm:pb-24 sm:pt-28 md:pt-40">
        <Reveal className="mx-auto max-w-6xl">
          <div className="relative grid overflow-hidden rounded-[28px] border border-white/10 bg-[#0D0D0D] sm:rounded-[32px] md:grid-cols-2">
            <div className="pointer-events-none absolute -left-24 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-[#8CFF2F]/10 blur-3xl" />
            <div className="relative flex flex-col justify-center gap-5 p-6 sm:gap-6 sm:p-8 md:p-14">
              <h2 className="font-heading text-3xl font-semibold leading-[1.1] tracking-tight text-white sm:text-4xl md:text-5xl">
                Ready to show the world what you build?
              </h2>
              <p className="max-w-md text-sm text-neutral-400 sm:text-base md:text-lg">
                Claim your page and publish your portfolio — it only takes 2 minutes.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <PrimaryButton href="/signup" className="w-full sm:w-auto">Get started free</PrimaryButton>
                <SecondaryButton href="/login" className="w-full sm:w-auto">Log in</SecondaryButton>
              </div>
            </div>
            <motion.div
              initial={{ opacity: 0, y: 80, rotate: 4 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 1.1, delay: 0.2, ease: EASE }}
              className="relative min-h-[280px] sm:min-h-[360px] md:min-h-[520px]"
            >
              <Image
                src={`${ASSET}/step-publish.jpg`}
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                alt="Pagebuild portfolio on mobile"
                className="object-cover object-center"
              />
            </motion.div>
          </div>
        </Reveal>
      </section>

      {/* ------------------------------ Footer ----------------------------- */}
      <footer className="border-t border-white/[0.06] px-5 pb-10 pt-16">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[1.5fr_1fr_1fr]">
          <div className="flex flex-col items-start gap-4">
            <Link href="/" aria-label="Pagebuild home" className="inline-block">
              <PagebuildWordmark className="h-[28px] w-auto object-left" />
            </Link>
            <p className="max-w-xs text-sm text-neutral-500">
              Your all-in-one portfolio for developers, researchers and tech
              professionals.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">Quick menu</h4>
            <ul className="mt-4 flex flex-col gap-3 text-sm text-neutral-500">
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={(e) => handleNavClick(e, l.href)}
                    className="transition hover:text-white"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">Information</h4>
            <ul className="mt-4 flex flex-col gap-3 text-sm text-neutral-500">
              <li>
                <Link href="/page/privacy" className="transition hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/page/terms" className="transition hover:text-white">
                  Terms
                </Link>
              </li>
              <li>
                <a href="mailto:support@pagebuild.org" className="transition hover:text-white">
                  Contact
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mx-auto mt-14 flex max-w-6xl flex-col items-center justify-between gap-3 border-t border-white/[0.06] pt-8 text-xs text-neutral-500 sm:flex-row">
          <span>© {new Date().getFullYear()} Pagebuild. All rights reserved.</span>
          <span className="inline-flex items-center gap-1.5">
            Developed by{" "}
            <a
              href="https://x.com/muntasirarafatx"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-neutral-300 underline decoration-neutral-700 underline-offset-4 transition hover:text-white"
            >
              <XPlatformSvg className="h-3.5 w-3.5 fill-current" />
              <span>Moon</span>
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}
