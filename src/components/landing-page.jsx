"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Disclosure,
  DisclosureButton,
  DisclosurePanel,
} from "@headlessui/react";
import {
  IconArrowRight,
  IconChevronDown,
  IconCopy,
  IconMenu2,
} from "@tabler/icons-react";
import Marquee from "react-fast-marquee";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import {
  AvatarMaskEdgeSvg,
  DribbbleSvg,
  FigmaSvg,
  HandDrawnArrowSvg,
  HeartOutlineSvg,
  LinkedInSvg,
  MediumSvg,
  PagebuildMark,
  PagebuildWordmark,
  PlaySvg,
  ProductHuntSvg,
  SpotifySvg,
  SubscribeMailSvg,
  XPlatformSvg,
  XWhiteSvg,
} from "@/components/jingle-icons";

const NAV_SECTIONS = [
  { id: "features", label: "Features" },
  { id: "testimonials0", label: "Testimonials" },
  { id: "faq0", label: "FAQ" },
];

const CREATORS = [
  "/images/avatars/farhan.jpeg",
  "/images/avatars/victor.webp",
  "/images/avatars/yucheng.jpeg",
  "/images/avatars/zeng.webp",
  "/images/avatars/merlo.webp",
  "/images/avatars/mushfiq.jpeg",
  "/images/avatars/andy.jpeg",
  "/images/avatars/tiange.webp",
  "/images/avatars/shane.webp",
  "/images/avatars/leo.jpeg",
  "/images/avatars/meir.webp",
  "/images/avatars/nikita.webp",
  "/images/avatars/bon.webp",
];

const MARQUEE_ICONS = [
  "/images/home/marquee/1.png",
  "/images/home/marquee/2.png",
  "/images/home/marquee/3.png",
  "/images/home/marquee/4.png",
  "/images/home/marquee/5.png",
  "/images/home/marquee/6.png",
  "/images/home/marquee/7.png",
  "/images/home/marquee/8.png",
  "/images/home/marquee/10.png",
  "/images/home/marquee/11.png",
  "/images/home/marquee/12.png",
  "/images/home/marquee/13.png",
  "/images/home/marquee/14.png",
  "/images/home/marquee/15.png",
  "/images/home/marquee/16.png",
  "/images/home/marquee/17.png",
  "/images/home/marquee/18.png",
  "/images/home/marquee/19.png",
  "/images/home/marquee/20.png",
  "/images/home/marquee/21.png",
];

const FEATURES_LIST = [
  {
    title: "Embed & Engage",
    description: "Just drag and drop any elements you want",
    img1: "/images/feature-select.png",
    img2: "/images/feature-drag.png",
    layout: "featured",
    span: "span-1",
  },
  {
    title: "Ultrafast",
    description: "100x faster than building a site on a no-code platform",
    img: "/images/lightning.png",
    layout: "image-text-vertical",
  },
  {
    title: "Instant",
    description: "No technical skills required",
    percentage: 75,
    img1: "/images/feature-instant1.png",
    img2: "/images/feature-instant2.png",
    img3: "/images/feature-instant3.png",
    layout: "image-percentage-vertical",
  },
  {
    title: "Real-time analytics",
    description: "Detailed insights at your fingertips",
    img: "/images/feature-analytics.png",
    layout: "image-text-vertical",
  },
  {
    title: "Share links",
    description: "Share any idea or link you want",
    img: "/images/feature-share.png",
    layout: "image-text-vertical",
  },
  {
    title: "SEO ready",
    description: "Boost search engine visibility",
    img: "/images/feature-seo.png",
    layout: "image-text-vertical",
  },
  {
    title: "Responsive design",
    description: "Every element automatically adjusts to fit all your devices",
    img1: "/images/feature-responsive1.png",
    img2: "/images/feature-responsive2.png",
    img3: "/images/feature-responsive3.png",
    layout: "multi-image-text-vertical",
    span: "span-1",
    flag: true,
  },
  {
    title: "Multiple themes",
    description: "Switch between custom themes",
    img1: "/images/feature-theme1.png",
    img2: "/images/feature-theme2.png",
    img3: "/images/feature-theme3.png",
    img4: "/images/feature-theme4.png",
    layout: "multi-image-text-horizontal",
    flag: true,
  },
  {
    title: "Password protection",
    description: "exclusive access",
    img1: "/images/feature-passwordKey1.png",
    img2: "/images/feature-password.png",
    img3: "/images/feature-passwordKey2.png",
    layout: "multi-image-text-vertical",
    flag: true,
  },
  {
    title: "Unique link",
    description: "Pagebuild/name or bring your own domain",
    layout: "unique-branded",
  },
];

const TESTIMONIALS_DATA = [
  {
    name: "Nikita End",
    title: "Product manager at Bloomy AI",
    content:
      "Really nice, it looks better than most of your competitors. Also, I can honestly say that you have perfect landing page.",
    platform: "Product Hunt",
    avatar: "/images/avatars/nikita.webp",
    date: "Dec 25, 2023",
  },
  {
    name: "Germán Merlo",
    title: "Indie maker",
    content:
      "It is great to see you launching this, and it's the perfect way to showcase your personal brand! Keep up the good work!",
    platform: "Product Hunt",
    avatar: "/images/avatars/merlo.webp",
    date: "Dec 25, 2023",
  },
  {
    name: "Tiange Ling",
    title: "CEO at Dubbing AI",
    content:
      "Congrats! Nice product. Its really important for startup founders to build their own brands. This tool helps enormously.",
    platform: "Product Hunt",
    avatar: "/images/avatars/tiange.webp",
    date: "Dec 25, 2023",
  },
  {
    name: "Leo Y",
    title: "Founder & CEO of Flot.ai",
    content:
      "Wow, Pagebuild is an excellent tool for personal brand-building. I'm truly impressed by its comprehensive features such as showcasing links, portfolios, skills, and achievements. It's really a great platform for better connectivity with audiences and I believe it will leave a great impact. Keep up the fantastic work!",
    platform: "Product Hunt",
    avatar: "/images/avatars/leo.jpeg",
    date: "Dec 25, 2023",
  },
  {
    name: "Meir Davidov",
    title: "Founder at Ecomzap",
    content:
      "The fact that it provides analytics is super convenient and increases retention which is key to getting product market fits. Good job!",
    platform: "Product Hunt",
    avatar: "/images/avatars/meir.webp",
    date: "Dec 25, 2023",
  },
  {
    name: "Bon",
    title: "Indie Maker & SaaS Founder",
    content:
      "This is the first bio tool I've used! It's incredibly beautiful, and I also love the name of this product.",
    platform: "Product Hunt",
    avatar: "/images/avatars/bon.webp",
    date: "Dec 25, 2023",
  },
  {
    name: "Victor Zhang",
    title: "Founder of MyMap.AI",
    content: "Great name & Great project! Most of all, great job!",
    platform: "Product Hunt",
    avatar: "/images/avatars/victor.webp",
    date: "Dec 25, 2023",
  },
  {
    name: "Yucheng L",
    title: "ex-CTO & Investor of Sequoia-led startup",
    content:
      "We always believe indie hackers can create high quality products which usually require a team to work on. Great launch! Looking forward to all the amazing potentials we will witness together - code-generated bio? higher SEO rank? more styles? custom widgets? YES!",
    platform: "Product Hunt",
    avatar: "/images/avatars/yucheng.jpeg",
    date: "Dec 25, 2023",
  },
  {
    name: "Zeng",
    title: "AI Art Alchemist",
    content:
      "Congratulations!🎊 I'm so happy that you are launching Pagebuild today! Watching you build in public is inspiring. You have found the key features of what a link in bio should be, elevating it with features that creators actually need. I am so proud to be your beta tester, and I love all the new features you keep on shipping!",
    platform: "Product Hunt",
    avatar: "/images/avatars/zeng.webp",
    date: "Dec 25, 2023",
  },
  {
    name: "Shane Yan",
    title: "Product owner of Codebay",
    content:
      "🥳 Super impressed by Pagebuild. The UI design is sleek and easy to use. Love it! Plus, it’s super handy. Big thumbs up!",
    platform: "Product Hunt",
    avatar: "/images/avatars/shane.webp",
    date: "Dec 25, 2023",
  },
  {
    name: "Mushfiq Sajib",
    title: "AI Enthusiast",
    content:
      "Leveraging Pagebuild for a centralized portfolio is a smart move.<br/><br/>Your success story speaks volumes about innovation in digital product sales.",
    platform: "X",
    avatar: "/images/avatars/mushfiq.jpeg",
    date: "Dec 14, 2023",
  },
  {
    name: "Farhan",
    title: "Founder of The AI Pro Max",
    content:
      "Pagebuild sounds like a fantastic platform for creators.<br/><br/>Simplifying the process of showcasing products and creations without the need for a website is a game-changer.",
    platform: "X",
    avatar: "/images/avatars/farhan.jpeg",
    date: "Dec 13, 2023",
  },
  {
    name: "Andy Cheung",
    title: "Data analyst & Creator",
    content:
      "I think Pagebuild is a great product, It addresses a existing problem for digital creators and offers a unique solution compared to other services.",
    platform: "Medium",
    avatar: "/images/avatars/andy.jpeg",
    date: "Nov 28, 2023",
  },
];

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
    question: "Is my data secure?",
    answer:
      "Absolutely. We take data security very seriously and use industry-standard practices to ensure your information is safe.",
  },
];

const LANGUAGES = [
  { code: "en", label: "🇺🇸 English" },
  { code: "zh-Hans", label: "🇨🇳 简体中文" },
  { code: "zh-Hant", label: "🇨🇳 正體中文" },
  { code: "ja", label: "🇯🇵 日本語" },
];

function PillButton({ icons = null, label = "", WrapclassName, labelclassName }) {
  return (
    <button
      type="button"
      className={cn("inline-flex items-center justify-center", WrapclassName)}
    >
      <div className="flex items-center justify-center space-x-1">
        {icons}
        <span className={cn(labelclassName)}>{label}</span>
      </div>
    </button>
  );
}

function BentoCardJ({
  icon,
  title,
  description,
  button,
  iconWrapclassName,
  titleclassName,
  desclassName,
  WrapclassName,
}) {
  return (
    <div className={cn(WrapclassName, "flex flex-col justify-center text-slate-900")}>
      <div className={cn(iconWrapclassName)}>{icon}</div>
      <div className="flex-col">
        <p className={cn(titleclassName)}>{title}</p>
        {description && <p className={cn(desclassName)}>{description}</p>}
      </div>
      {button}
    </div>
  );
}

function BentoCardG({
  icon,
  title,
  description,
  button1,
  button2,
  iconWrapclassName,
  titleclassName,
  WrapclassName,
}) {
  return (
    <div className={cn(WrapclassName, "flex flex-col justify-center text-slate-900")}>
      {icon && <div className={cn(iconWrapclassName)}>{icon}</div>}
      <div className="flex-col">
        <p className={cn(titleclassName)}>{title}</p>
        {description && (
          <p className="text-xl font-normal text-[#738396]">{description}</p>
        )}
      </div>
      <div className="flex items-center justify-between gap-1.5">
        {button1}
        {button2}
      </div>
    </div>
  );
}

function VideoFloatingCard({ WrapclassName, ImageclassName, src }) {
  return (
    <div
      className={cn(
        "relative inline-flex items-center justify-center overflow-hidden",
        WrapclassName
      )}
    >
      <Image
        src={src}
        width={232}
        height={232}
        className={cn(ImageclassName, "h-full w-full object-cover")}
        alt="video-thumbnail"
      />
      <div className="absolute inline-flex h-[50px] w-[50px] items-center justify-center rounded-full bg-white shadow-md">
        <PlaySvg color="black" width={34} height={34} />
      </div>
    </div>
  );
}

function HeroLeftCards() {
  return (
    <div className="hidden md:block">
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -left-[20px] top-[100px] xl:top-[50px]"
      >
        <VideoFloatingCard
          WrapclassName="h-[177px] w-[177px] -rotate-[6deg] rounded-[30px]"
          src="/images/home/hero/video.png"
        />
      </motion.div>

      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
        className="absolute top-[650px] -left-[70px] xl:top-[220px] xl:-left-[40px]"
      >
        <BentoCardJ
          title="Your fav music"
          description="The best playlist ever"
          icon={<SpotifySvg color="white" className="h-full w-full" />}
          iconWrapclassName="bg-[#1ED760] h-[40px] w-[40px] rounded-[10px] p-[10px] xl:w-[60px] xl:h-[60px]"
          titleclassName="text-[18px] font-medium xl:text-[22px]"
          desclassName="text-[12px] font-normal text-[#738396] xl:text-[14px]"
          button={
            <PillButton
              icons={<PlaySvg color="white" width={16} height={20} />}
              label="Play"
              labelclassName="text-white font-medium text-[12px] xl:text-[14px]"
              WrapclassName="bg-[#1ED760] rounded-[300px] w-[100px] py-2"
            />
          }
          WrapclassName="space-y-4 rotate-[10deg] shadow-lg rounded-[30px] border border-[#D5E2DA] bg-[#EDFCF3] w-[200px] h-[200px] xl:w-[250px] xl:h-[250px] px-6"
        />
      </motion.div>

      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
        className="absolute -left-[90px] top-[400px] z-10 xl:top-[370px] xl:left-[80px]"
      >
        <BentoCardJ
          title="Pagebuild"
          icon={<SubscribeMailSvg color="white" className="h-full w-full" />}
          iconWrapclassName="bg-[#F9BA25] h-[40px] w-[40px] rounded-[9px] p-[10px]"
          titleclassName="text-base font-medium"
          button={
            <PillButton
              label="Subscribe"
              labelclassName="text-white font-medium p-2 text-[12px] xl:text-[14px]"
              WrapclassName="bg-[#F9BA25] rounded-[300px] w-[110px]"
            />
          }
          WrapclassName="space-y-4 xl:rotate-[6deg] w-[184px] h-[184px] shadow-lg rotate-[15deg] rounded-[31px] border border-[#E5E5E5] bg-[#FCF6E8] px-5 xl:w-[200px] xl:h-[200px]"
        />
      </motion.div>

      <motion.div
        animate={{ y: [0, 7, 0] }}
        transition={{ duration: 6.4, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
        className="absolute -left-[70px] top-[850px] xl:top-[420px] xl:-left-[25px] xl:-z-10"
      >
        <BentoCardG
          title="Mobile UI Kit"
          icon={<FigmaSvg width={30} height={50} />}
          iconWrapclassName="bg-[#252539] h-[70px] w-[70px] rounded-full p-[10px] inline-flex items-center justify-center"
          titleclassName="text-[20px] font-medium"
          button1={
            <PillButton
              icons={<HeartOutlineSvg color="#8F979D" width={14} height={18} />}
              label="2.9k"
              labelclassName="text-[#8F979D] font-medium text-[14px]"
              WrapclassName="border border-[#E5E5E5] rounded-[5px] py-2 flex-1"
            />
          }
          button2={
            <PillButton
              icons={<IconCopy color="white" width={21} height={23} />}
              label="1.9k"
              labelclassName="text-white font-medium text-[14px]"
              WrapclassName="bg-[#357FD8] rounded-[5px] py-2 flex-1"
            />
          }
          WrapclassName="space-y-4 xl:-rotate-[10deg] h-[272px] w-[272px] xl:w-[300px] xl:h-[300px] rotate-[20deg] shadow-lg rounded-[31px] border border-[#E5E5E5] bg-[#F8F2FF] px-9"
        />
      </motion.div>
    </div>
  );
}

function HeroRightCards() {
  return (
    <div className="hidden md:block">
      <div className="absolute right-0 top-[100px] xl:top-[50px]">
        <motion.div
          animate={{ y: [0, -7, 0] }}
          transition={{ duration: 5.4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -right-[45px] top-[10px] z-10"
        >
          <BentoCardJ
            title="Linkedin profile"
            description="About you. Your occupation. Jobs. Positions you have worked at."
            icon={<LinkedInSvg color="white" width={20} height={20} />}
            iconWrapclassName="bg-[#006699] h-[40px] w-[40px] rounded-[10px] p-[10px]"
            titleclassName="text-[18px] font-medium"
            desclassName="text-[12px] font-normal text-[#738396]"
            WrapclassName="space-y-4 shadow-lg rounded-[30px] -rotate-[18deg] border border-[#E5E5E5] bg-[#ECF1F4] w-[187px] h-[187px] px-3"
          />
        </motion.div>

        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 6.1, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
          className="absolute -right-[100px] top-[300px] xl:right-[100px] xl:top-[250px] xl:-z-10"
        >
          <BentoCardJ
            title="Apple"
            description="Product Designer Apr 2020 - May 2023"
            icon={<LinkedInSvg color="white" width={20} height={20} />}
            iconWrapclassName="bg-[#0A66C2] h-[40px] w-[40px] rounded-[10px] p-[10px]"
            titleclassName="text-[18px] font-medium"
            desclassName="text-[12px] font-normal text-[#738396]"
            WrapclassName="space-y-4 shadow-lg rounded-[30px] -rotate-[15deg] border border-[#E5E5E5] bg-[#EDF5FD] w-[190px] h-[190px] px-3"
          />
        </motion.div>

        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 5.7, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
          className="absolute -right-[90px] top-[600px] z-10 xl:top-[350px] xl:-right-[50px]"
        >
          <BentoCardJ
            title="Your X"
            description="@xname"
            icon={<XWhiteSvg width={20} height={20} />}
            iconWrapclassName="bg-[#000000] h-[40px] w-[40px] rounded-[10px] p-[10px]"
            titleclassName="text-[18px] font-medium"
            desclassName="text-[12px] font-normal text-[#738396]"
            WrapclassName="space-y-4 shadow-lg rounded-[30px] -rotate-[25deg] border border-[#E5E5E5] bg-[#FAFAFA] w-[220px] h-[220px] xl:w-[250px] xl:h-[250px] px-3"
            button={
              <PillButton
                label="Follow 1.3k"
                labelclassName="text-white font-medium p-2 text-[12px] xl:text-[14px]"
                WrapclassName="bg-[#000000] rounded-[300px] w-[110px]"
              />
            }
          />
        </motion.div>

        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 6.3, repeat: Infinity, ease: "easeInOut", delay: 0.7 }}
          className="absolute -right-[20px] top-[820px] -z-10 xl:top-[150px] xl:-right-[10px]"
        >
          <BentoCardJ
            title="Dribbble"
            description="@dribbblename"
            icon={<DribbbleSvg width={35} height={35} />}
            iconWrapclassName="bg-[#FFABE7] h-[50px] w-[50px] rounded-full p-[10px] inline-flex justify-center items-center"
            titleclassName="text-[18px] font-medium"
            desclassName="text-[12px] font-normal text-[#738396]"
            WrapclassName="space-y-4 shadow-lg rounded-[30px] xl:rotate-[25deg] rotate-[10deg] border border-[#E5E5E5] bg-[#FFF6FD] w-[220px] h-[220px] px-5"
          />
        </motion.div>
      </div>
    </div>
  );
}

function PlatformIcon({ platform }) {
  switch (platform) {
    case "X":
      return <XPlatformSvg className="h-6 w-6 fill-black dark:fill-slate-200" />;
    case "Product Hunt":
      return <ProductHuntSvg className="h-6 w-6" />;
    case "Medium":
      return <MediumSvg className="h-6 w-6 fill-black dark:fill-slate-200" />;
    default:
      return null;
  }
}

function TestimonialCard({ testimonial }) {
  return (
    <div className="w-full rounded-2xl border border-slate-400/10 bg-white px-8 py-12 shadow-sm shadow-gray-900/5 dark:border-neutral-600/40 dark:bg-neutral-800">
      <div className="flex w-full items-center">
        <Image
          className="h-12 w-12 rounded-full bg-slate-50 object-cover"
          src={testimonial.avatar}
          width={48}
          height={48}
          alt={testimonial.name}
        />
        <div className="flex-1 flex-grow pl-3">
          <div className="my-auto flex justify-between">
            <div>
              <div className="text-md inline font-bold text-black dark:text-white">
                {testimonial.name}
              </div>
              <div className="text-sm text-slate-500 dark:text-slate-200">
                {testimonial.title}
              </div>
            </div>
            <span aria-label={testimonial.platform}>
              <PlatformIcon platform={testimonial.platform} />
            </span>
          </div>
        </div>
      </div>
      <div className="mt-4 w-full flex-grow">
        <div
          className="text-md text-slate-700 dark:text-slate-200"
          dangerouslySetInnerHTML={{ __html: testimonial.content }}
        />
      </div>
      <div className="mt-2 flex w-full justify-between">
        <div className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          {testimonial.date}
        </div>
      </div>
    </div>
  );
}

export function LandingPage() {
  const router = useRouter();
  const { status } = useSession();
  const isLoggedIn = status === "authenticated";
  const [isSticky, setIsSticky] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState(NAV_SECTIONS[0].id);
  const [username, setUsername] = useState("");

  useEffect(() => {
    function onScroll() {
      const anchor = document.body.querySelector(".header-anchor");
      if (!anchor) return;

      const bottoms = NAV_SECTIONS.map(({ id }) => {
        const el = document.getElementById(id);
        if (!el) return 0;
        return el.offsetTop + el.getBoundingClientRect().height;
      });

      for (let idx = 0; idx < bottoms.length; idx++) {
        const prev = idx > 0 ? bottoms[idx - 1] : 0;
        if (window.scrollY < bottoms[idx] - 50 && window.scrollY > prev - 50) {
          setActiveSection(NAV_SECTIONS[idx].id);
          break;
        }
      }

      setIsSticky(window.scrollY >= anchor.offsetTop - 200);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const doubledCreators = useMemo(
    () => Array.from({ length: 2 }).fill(CREATORS).flat(),
    []
  );

  const creatorsKeyframes = useMemo(() => {
    const half = doubledCreators.length / 2;
    const steps = [];
    for (let i = 0; i <= half; i++) {
      steps.push(
        `${((100 / half) * i * (46 / 48)).toFixed(4)}%, ${(
          (100 / half) *
          i
        ).toFixed(4)}% { transform: translateX(-${40 * i}px) }`
      );
    }
    return `
      @keyframes trotting-horizontal {
        ${steps.join("\n")}
      }
      .creators {
        width: ${40 * doubledCreators.length}px;
        animation: trotting-horizontal ${0.6 * doubledCreators.length}s ease-in-out 2s infinite;
      }
    `;
  }, [doubledCreators.length]);

  const testimonialColumns = useMemo(() => {
    const cols = [[], [], []];
    const heights = [0, 0, 0];
    TESTIMONIALS_DATA.forEach((item) => {
      const weight = item.content ? item.content.length : 0;
      const minIdx = heights.indexOf(Math.min(...heights));
      heights[minIdx] += weight;
      cols[minIdx].push(item);
    });
    return cols.map((col) => [...col, ...col]);
  }, []);

  const handleClaimSubmit = (e) => {
    e.preventDefault();
    const cleaned = username.trim().replace(/[^a-zA-Z0-9_-]/g, "");
    if (cleaned) {
      router.push(`/signup?domain=${encodeURIComponent(cleaned)}`);
    } else {
      router.push("/signup");
    }
  };

  return (
    <div className="dark min-h-screen bg-neutral-950 text-slate-900 antialiased">
      {/* Header: relative at top (no hero crop), fixed on scroll */}
      <header
        className={cn(
          "z-[100] bg-white/80 py-4 backdrop-blur-2xl dark:bg-neutral-950/80",
          isSticky ? "fixed inset-x-0 top-0 shadow-sm" : "relative"
        )}
      >
        <div className="mx-auto h-10 max-w-7xl px-5 max-[1280px]:max-w-6xl lg:px-0">
          <div className="flex items-center justify-between gap-5">
            <Link href="/" className={cn({ hidden: isSticky })}>
              <PagebuildWordmark className="h-[32px]" />
            </Link>

            <div className={cn("flex items-center", { hidden: !isSticky })}>
              <div className="flex items-center gap-5 text-sm lg:flex-grow">
                {NAV_SECTIONS.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className={cn(
                      "border-b border-transparent py-2 text-center font-medium text-black/80 transition hover:text-black/90 dark:text-white dark:hover:text-white/90",
                      {
                        "!border-black/80 dark:!border-white":
                          activeSection === sec.id,
                      }
                    )}
                  >
                    {sec.label}
                  </a>
                ))}
              </div>
            </div>

            {/* Mobile Menu */}
            <div className="lg:hidden">
              <button
                type="button"
                className="flex items-center rounded border border-slate-900 px-3 py-2 text-slate-900 dark:border-white dark:text-white lg:hidden"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label="Toggle menu"
              >
                <IconMenu2 className="h-3 w-3" />
              </button>
              {mobileOpen && (
                <div className="fixed left-0 top-[70px] z-50 flex w-screen flex-col gap-4 bg-white px-5 py-5 ring-0 dark:bg-neutral-900">
                  {isLoggedIn ? (
                    <Link
                      className="w-full rounded-xl bg-black px-5 py-2.5 text-center font-semibold text-white hover:bg-slate-900/90 dark:bg-white dark:text-black dark:hover:bg-white/90"
                      href="/dashboard"
                      onClick={() => setMobileOpen(false)}
                    >
                      Dashboard
                    </Link>
                  ) : (
                    <>
                      <Link
                        className="w-full text-center font-semibold text-black dark:text-white"
                        href="/login"
                        onClick={() => setMobileOpen(false)}
                      >
                        Log in
                      </Link>
                      <Link
                        className="w-full rounded-xl bg-black px-5 py-2.5 text-center font-semibold text-white hover:bg-slate-900/90 dark:bg-white dark:text-black dark:hover:bg-white/90"
                        href="/signup"
                        onClick={() => setMobileOpen(false)}
                      >
                        Claim my Pagebuild
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Desktop Actions */}
            <div className="hidden items-center gap-5 lg:flex">
              {isLoggedIn ? (
                <Link
                  className="rounded-xl bg-black px-5 py-2.5 font-semibold text-white hover:bg-slate-900/90 dark:bg-white dark:text-black dark:hover:bg-white/90"
                  href="/dashboard"
                >
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    className="mr-3 font-semibold text-black dark:text-white"
                    href="/login"
                  >
                    Log in
                  </Link>
                  <Link
                    className="rounded-xl bg-black px-5 py-2.5 font-semibold text-white hover:bg-slate-900/90 dark:bg-white dark:text-black dark:hover:bg-white/90"
                    href="/signup"
                  >
                    Claim my Pagebuild
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section (`es`) */}
      <section className="isolate relative overflow-hidden px-5 py-12 pt-16 max-[1280px]:mx-auto max-[1280px]:max-w-6xl max-md:pt-24 md:pt-36 lg:px-0 xl:pt-48">
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="z-20 mb-8 text-center text-4xl font-bold !leading-tight dark:text-white md:text-5xl lg:text-7xl"
        >
          Portfolio for <br />
          <span className="inline-block bg-gradient-to-r from-purple-500 via-red-500 to-yellow-400 bg-clip-text text-transparent">
            Tech professionals
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08 }}
          className="mx-auto max-w-screen-md text-center text-slate-900 dark:text-white/80 md:max-w-[560px] lg:text-xl"
        >
          Build a dynamic, personal website that showcases your engineering
          projects, publications, skills, and CV.
        </motion.p>

        <motion.form
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.16 }}
          className="mx-auto mt-12 flex w-full items-center justify-between gap-2 self-center overflow-hidden rounded-full border-2 border-solid border-gray-200 pl-6 dark:border-white max-md:pl-5 md:max-w-[430px] lg:max-w-[450px]"
          onSubmit={handleClaimSubmit}
        >
          <div className="flex min-w-0 flex-1 items-center text-lg text-slate-500">
            <span className="shrink-0 font-bold text-slate-900 dark:text-white">
              pagebuild.me/
            </span>
            <input
              type="text"
              name="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="yourname"
              className="min-w-0 flex-1 bg-transparent font-bold text-slate-900 placeholder:font-bold placeholder:text-neutral-500 focus:outline-0 focus:ring-0 dark:text-white"
            />
          </div>
          <button
            type="submit"
            className="-mr-0.5 shrink-0 whitespace-nowrap rounded-full bg-blue-600 px-3.5 py-2.5 text-center text-lg font-bold text-white transition hover:opacity-90 dark:bg-white dark:text-slate-900 lg:px-6"
          >
            <IconArrowRight className="lg:hidden" />
            <span className="hidden lg:inline">Claim my page</span>
          </button>
        </motion.form>

        <div className="mt-16 text-center font-medium text-slate-900 dark:text-white">
          The go-to option for thousands of developers, tech pros &amp;
          researchers.
        </div>

        {/* Horizontal Creator Avatars Carousel */}
        <div className="mt-3 flex justify-center">
          <div className="relative w-[328px] overflow-x-hidden">
            <style dangerouslySetInnerHTML={{ __html: creatorsKeyframes }} />
            <div className="creators flex items-center pl-2">
              {doubledCreators.map((avatarSrc, idx) => (
                <Image
                  key={idx}
                  className="-ml-2 h-12 w-12 rounded-full bg-slate-50 object-cover dark:bg-white/80"
                  src={avatarSrc}
                  width={100}
                  height={100}
                  alt="Avatar for Pagebuild user"
                />
              ))}
            </div>
            <AvatarMaskEdgeSvg className="pointer-events-none absolute inset-y-0 left-0 w-6 text-white dark:text-neutral-950" />
            <AvatarMaskEdgeSvg className="pointer-events-none absolute inset-y-0 right-0 w-6 rotate-180 text-white dark:text-neutral-950" />
          </div>
        </div>

        {/* Hero Main Showcase Image */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65 }}
          className="pt-16 md:px-[50px] md:pt-[300px] xl:pt-[100px]"
        >
          <div className="relative mx-auto max-h-[899px] max-w-[1390px] overflow-hidden rounded-xl shadow-md lg:mt-8 lg:rounded-2xl">
            <Image
              className="h-full w-full object-cover"
              src="/images/heroImage.webp"
              width={2048}
              height={1228}
              priority
              alt="Hero Image"
            />
          </div>
        </motion.div>

        <HeroLeftCards />
        <HeroRightCards />
      </section>

      {/* Features Wrapper (`#features`) */}
      <section id="features">
        {/* Digital Assets Hub + Counter-Scrolling 2-Row Marquee (`eu`) */}
        <section className="header-anchor md:pt-24">
          <div className="mx-auto max-w-7xl px-5 py-12 max-[1280px]:max-w-6xl max-md:mt-10 lg:px-0">
            <h2 className="mx-auto mb-4 text-center text-2xl font-bold !leading-tight text-slate-900 dark:text-white md:max-w-3xl md:text-5xl">
              Struggling to showcase all your digital assets{" "}
              <span className="font-extrabold text-yellow-500">
                in one place
              </span>
              ?
            </h2>
            <p className="mx-auto max-w-3xl text-center text-slate-700 dark:text-white/80 md:text-xl">
              Content comes in various forms, and we make it work altogether.
            </p>

            {/* Connected Digital Assets Diagram with Pagebuild Hub Mark */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6 }}
              className="mx-auto mt-20 flex w-full justify-center lg:w-[960px]"
            >
              <div className="relative inline-block max-w-[720px]">
                <Image
                  src="/images/home/digital.png"
                  width={720}
                  height={572}
                  alt="digital"
                  className="h-auto w-full"
                />
                {/* Exact sub-pixel overlay replacing the Jingle bell with Pagebuild mark */}
                <div className=" absolute left-[40.09%] top-[72.15%] flex h-[24.14%] w-[19.83%] items-center justify-center rounded-full bg-[#09090B] text-white">
                  <PagebuildMark className="h-[46%] w-[46%]" />
                </div>
              </div>
            </motion.div>

            {/* 2-Row Counter-Scrolling App Icons Marquee */}
            <div className="mx-auto mt-32 flex flex-col items-center overflow-hidden lg:w-[800px]">
              <p className="text-[13px] text-gray-400">And Many more...</p>
              <div className="relative w-full">
                <div className="mt-6 flex flex-col overflow-hidden">
                  <div className="flex">
                    <Marquee
                      speed={30}
                      gradient={true}
                      gradientColor="#0a0a0a"
                      gradientWidth={120}
                      autoFill
                    >
                      {MARQUEE_ICONS.map((src, idx) => (
                        <div
                          key={`left-${idx}`}
                          className="mx-1 h-[31px] w-[31px] md:h-[50px] md:w-[50px]"
                        >
                          <Image
                            src={src}
                            width={50}
                            height={50}
                            className="h-full w-full"
                            alt={`marquee-widgets-left-${idx}`}
                          />
                        </div>
                      ))}
                    </Marquee>
                  </div>

                  <div className="flex pt-2">
                    <Marquee
                      direction="right"
                      speed={30}
                      gradient={true}
                      gradientColor="#0a0a0a"
                      gradientWidth={120}
                      autoFill
                    >
                      {MARQUEE_ICONS.slice()
                        .reverse()
                        .map((src, idx) => (
                          <div
                            key={`right-${idx}`}
                            className="mx-1 h-[31px] w-[31px] md:h-[50px] md:w-[50px]"
                          >
                            <Image
                              src={src}
                              width={50}
                              height={50}
                              className="h-full w-full"
                              alt={`marquee-widgets-right-${idx}`}
                            />
                          </div>
                        ))}
                    </Marquee>
                  </div>
                </div>
              </div>

              <Link
                href="/signup"
                className="mt-36 flex w-[300px] items-center justify-center gap-1 rounded-[44px] bg-[#0A95FF] px-[10px] py-[12px] text-[20px] font-medium text-white transition hover:opacity-90 sm:px-[20px] sm:py-[16px] sm:text-[24px] lg:w-[300px]"
              >
                <span>Start my Portfolio</span>
                <IconArrowRight size={30} />
              </Link>
            </div>
          </div>
        </section>

        {/* Bento Features Grid (`ee` — "Where Simplicity Meets Power") */}
        <section className="mx-auto mt-24 max-w-7xl px-5 py-12 max-[1280px]:max-w-6xl max-md:mt-10 lg:px-0">
          <h2 className="leading mb-4 text-center text-2xl font-bold text-slate-900 dark:text-white md:text-5xl">
            Where Simplicity Meets Power
          </h2>
          <p className="mx-auto max-w-4xl text-center text-lg text-slate-700 dark:text-white/80 md:text-2xl">
            Pagebuild redefines the art of personal branding, merging simplicity
            and power to create an intuitive personal website that amplifies
            your digital presence.
          </p>

          <div className="mt-12 space-y-4 px-2 sm:grid sm:grid-cols-1 sm:gap-3 sm:space-y-0 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES_LIST.map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: (idx % 3) * 0.06 }}
                className={cn(
                  "row-span-1 flex items-center justify-center rounded-xl border border-slate-400/10 bg-gray-50 dark:border-neutral-800 dark:bg-neutral-900",
                  item.span
                    ? "order-1 col-span-full overflow-hidden p-0 md:col-span-2 lg:order-none"
                    : "order-2 lg:order-none",
                  item.flag ? "relative py-8" : "p-8"
                )}
              >
                {item.layout === "multi-image-text-vertical" && (
                  <div className="flex flex-col items-center">
                    <div className="flex items-end justify-center gap-5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        className={cn(
                          "w-fit",
                          item.flag ? "absolute left-0" : "",
                          item.span
                            ? "left-5 hidden md:block"
                            : "bottom-28 w-10 sm:w-12 md:bottom-40"
                        )}
                        src={item.img1}
                        alt={item.title}
                      />
                      <div className="px-8">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          className="w-full"
                          src={item.img2}
                          alt={item.title}
                        />
                      </div>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        className={cn(
                          "w-fit",
                          item.flag ? "absolute right-0" : "",
                          item.span
                            ? "right-5 hidden md:block"
                            : "top-5 w-8 sm:w-10"
                        )}
                        src={item.img3}
                        alt={item.title}
                      />
                    </div>
                    <h3 className="mt-8 px-8 text-center font-medium dark:text-white sm:text-lg md:text-xl">
                      {item.title}
                    </h3>
                    <p className="px-8 text-center text-[#8F979D]">
                      {item.description}
                    </p>
                  </div>
                )}

                {item.layout === "multi-image-text-horizontal" && (
                  <div className="flex w-full flex-col items-center">
                    <div className="flex w-full flex-col gap-3 overflow-hidden">
                      <div className="flex w-full justify-evenly gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.img1} alt={item.title} />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.img2} alt={item.title} />
                      </div>
                      <div className="flex w-full justify-evenly gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.img3} alt={item.title} />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.img4} alt={item.title} />
                      </div>
                    </div>
                    <h3 className="mt-8 font-medium dark:text-white sm:text-lg md:text-xl">
                      {item.title}
                    </h3>
                    <p className="text-center text-[#8F979D]">
                      {item.description}
                    </p>
                  </div>
                )}

                {item.layout === "image-text-vertical" && (
                  <div className="flex flex-col items-center">
                    <div>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img className="w-full" src={item.img} alt={item.title} />
                    </div>
                    <h3 className="mt-8 font-medium dark:text-white sm:text-lg md:text-xl">
                      {item.title}
                    </h3>
                    <p className="text-center text-[#8F979D]">
                      {item.description}
                    </p>
                  </div>
                )}

                {item.layout === "unique-branded" && (
                  <div className="flex flex-col items-center">
                    {/* Exact visual clone of feature-unique.png (262x155) rebranded to Pagebuild/ */}
                    <div className="flex h-[155px] w-[262px] items-center justify-center gap-3 select-none">
                      <span className="text-[28px] font-black italic tracking-tight text-[#0A95FF]">
                        Pagebuild/
                      </span>
                      <div className="relative flex flex-col gap-1.5 text-left text-[20px] leading-tight">
                        <span className="text-neutral-500/50">alex22</span>
                        <span className="font-medium text-white">nicka</span>
                        <span className="font-medium text-white">thomas</span>
                        <span className="text-neutral-500/50">marv</span>
                      </div>
                    </div>
                    <h3 className="mt-8 font-medium dark:text-white sm:text-lg md:text-xl">
                      {item.title}
                    </h3>
                    <p className="text-center text-[#8F979D]">
                      {item.description}
                    </p>
                  </div>
                )}

                {item.layout === "image-percentage-vertical" && (
                  <div className="flex flex-col items-center">
                    <div className="flex gap-2">
                      <div>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          className="h-full w-full"
                          src={item.img1}
                          alt={item.title}
                        />
                      </div>
                      <div>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          className="h-full w-full"
                          src={item.img2}
                          alt={item.title}
                        />
                      </div>
                      <div>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          className="h-full w-full"
                          src={item.img3}
                          alt={item.title}
                        />
                      </div>
                    </div>
                    <div className="mt-7 w-full rounded-lg bg-[#EBEBEB]">
                      <motion.div
                        initial={{ width: "0%" }}
                        whileInView={{ width: `${item.percentage}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7, ease: "easeOut" }}
                        className="progressbar-progress"
                        style={{ height: 8 }}
                      />
                    </div>
                    <div className="mt-1 text-[#FFABE7]">
                      {item.percentage}% done
                    </div>
                    <h3 className="mt-8 font-medium dark:text-white sm:text-lg md:text-xl">
                      {item.title}
                    </h3>
                    <p className="text-center text-[#8F979D]">
                      {item.description}
                    </p>
                  </div>
                )}

                {item.layout === "featured" && (
                  <div className="relative flex w-full p-8 sm:gap-4">
                    <div className="flex w-full flex-col items-center">
                      <div className="order-3 mt-5 flex gap-5 xl:order-2">
                        <div className="relative left-0 top-0 w-[120px] xl:absolute">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            className="w-full"
                            src={item.img1}
                            alt={item.title}
                          />
                        </div>
                        <div className="relative bottom-0 right-0 w-[80px] rotate-0 xl:absolute xl:-rotate-[25deg]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            className="w-full"
                            src={item.img2}
                            alt={item.title}
                          />
                        </div>
                      </div>

                      <div className="order-0 relative">
                        <div className="relative flex items-end">
                          <BentoCardJ
                            title="Your fav music"
                            description="The best playlist ever"
                            icon={
                              <SpotifySvg
                                color="white"
                                className="h-full w-full"
                              />
                            }
                            iconWrapclassName="bg-[#1ED760] h-[32px] w-[32px] rounded-[6px] p-[7px]"
                            titleclassName="text-[12px] font-medium mt-2"
                            desclassName="text-[8px] font-normal text-[#738396]"
                            button={
                              <PillButton
                                icons={
                                  <PlaySvg color="white" width={12} height={15} />
                                }
                                label="Play"
                                labelclassName="text-white font-medium text-[11px]"
                                WrapclassName="bg-[#1ED760] rounded-[300px] mt-1 py-[2px]"
                              />
                            }
                            WrapclassName="rounded-[19px] border border-[#D5E2DA] bg-[#EDFCF3] w-[120px] h-[120px] px-3 rotate-[-14deg]"
                          />

                          <BentoCardJ
                            title="Linkedin profile"
                            description="About you. Your occupation. Jobs. Positions you have worked at."
                            icon={
                              <LinkedInSvg
                                color="white"
                                className="h-full w-full"
                              />
                            }
                            iconWrapclassName="bg-[#006699] h-[34px] w-[34px] rounded-[10px] p-[7px]"
                            titleclassName="text-[13px] font-medium mt-3"
                            desclassName="text-[9px] font-normal text-[#738396]"
                            WrapclassName="md:ml-[-50px] ml-[-80px] rounded-[19px] border border-[#E5E5E5] bg-[#ECF1F4] w-[160px] h-[160px] px-4 rotate-[-10deg]"
                          />

                          <BentoCardJ
                            title="Dribbble"
                            description="@dribbblename"
                            icon={
                              <DribbbleSvg className="h-full w-full" />
                            }
                            iconWrapclassName="bg-[#FFABE7] h-[50px] w-[50px] rounded-full p-[8px]"
                            titleclassName="text-[18px] font-medium mt-12"
                            desclassName="text-[12px] font-normal text-[#738396]"
                            WrapclassName="z-[3] md:ml-[-50px] ml-[-80px] rounded-[19px] border border-[#E5E5E5] bg-[#FFF6FD] w-[185px] h-[185px] px-5"
                          />

                          <BentoCardJ
                            title="Pagebuild"
                            icon={
                              <SubscribeMailSvg
                                color="white"
                                className="h-full w-full"
                              />
                            }
                            iconWrapclassName="bg-[#F9BA25] h-[34px] w-[34px] rounded-[10px] p-[6px]"
                            titleclassName="text-[13px] font-medium mt-5"
                            button={
                              <PillButton
                                label="Subscribe"
                                labelclassName="text-white font-medium text-[13px]"
                                WrapclassName="bg-[#F9BA25] rounded-[300px] w-[100px] py-[4px] mt-5"
                              />
                            }
                            WrapclassName="z-[2] md:ml-[-50px] ml-[-80px] rounded-[19px] border border-[#E5E5E5] bg-[#FCF6E8] w-[160px] h-[160px] px-4 rotate-[10deg]"
                          />

                          <BentoCardJ
                            title="Your X"
                            description="@xname"
                            icon={<XWhiteSvg className="h-full w-full" />}
                            iconWrapclassName="bg-[#000000] h-[32px] w-[32px] rounded-[6px] p-[7px]"
                            titleclassName="text-[12px] font-medium mt-2"
                            desclassName="text-[8px] font-normal text-[#738396]"
                            WrapclassName="z-[1] md:ml-[-50px] ml-[-80px] rounded-[19px] border border-[#E5E5E5] bg-[#FAFAFA] w-[120px] h-[120px] px-3 rotate-[14deg]"
                            button={
                              <PillButton
                                label="Follow 1.3k"
                                labelclassName="text-white font-medium text-[10px]"
                                WrapclassName="bg-[#000000] rounded-[300px] mt-1 py-[2px] w-[80px]"
                              />
                            }
                          />

                          <BentoCardG
                            title="Mobile UI Kit"
                            icon={<FigmaSvg width={12} height={18} />}
                            iconWrapclassName="bg-[#252539] h-[26px] w-[26px] rounded-full p-[6px] inline-flex items-center justify-center"
                            titleclassName="text-[10px] font-medium mt-2"
                            button1={
                              <PillButton
                                icons={
                                  <HeartOutlineSvg
                                    color="#8F979D"
                                    width={10}
                                    height={14}
                                  />
                                }
                                label="2.9k"
                                labelclassName="text-[#8F979D] font-medium text-[8px]"
                                WrapclassName="border border-[#E5E5E5] rounded-[5px] py-[2px] flex-1 mt-1"
                              />
                            }
                            button2={
                              <PillButton
                                icons={
                                  <IconCopy
                                    color="white"
                                    width={10}
                                    height={14}
                                  />
                                }
                                label="1.9k"
                                labelclassName="text-white font-medium text-[8px]"
                                WrapclassName="bg-[#357FD8] rounded-[3px] py-[2px] flex-1 mt-1"
                              />
                            }
                            WrapclassName="absolute sm:block hidden right-[-40px] bottom-[-10px] rounded-[10px] border border-[#E5E5E5] bg-[#FAFAFA] w-[95px] h-[95px] p-2 rotate-[14deg]"
                          />
                        </div>
                      </div>

                      <div className="order-1 mt-4 flex flex-col items-center text-center">
                        <h3 className="mt-7 font-medium dark:text-white sm:text-lg md:text-xl">
                          {item.title}
                        </h3>
                        <p className="w-full text-center text-[#8F979D]">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </section>
      </section>

      {/* Testimonials (`ex` — 3-Column Infinite Vertical Scrolling Wall) */}
      <section id="testimonials0" className="pt-24">
        <div className="mx-auto max-w-7xl px-5 py-12 max-[1280px]:max-w-6xl max-md:mt-10 lg:px-0">
          <h2 className="mb-4 text-center text-2xl font-bold text-slate-900 dark:text-white md:text-5xl">
            Love Letters to Pagebuild
          </h2>
          <p className="mx-auto max-w-3xl text-center text-slate-700 dark:text-white/80 md:text-xl">
            Read user testimonials that warm the heart, showcasing how Pagebuild
            has become an integral part of their digital life.
          </p>

          <div className="testimonials relative -mx-4 mt-12 grid h-[49rem] max-h-[150vh] grid-cols-1 items-start gap-8 overflow-hidden px-4 sm:mt-20 md:grid-cols-2 lg:grid-cols-3">
            {testimonialColumns.map((col, colIdx) => (
              <div
                key={colIdx}
                className={`testimonial-column testimonial-column-${colIdx} flex flex-col gap-y-6 sm:gap-y-8 md:flex-1`}
              >
                {col.map((item, idx) => (
                  <TestimonialCard key={`${colIdx}-${idx}`} testimonial={item} />
                ))}
              </div>
            ))}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-white dark:from-neutral-950" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-white dark:from-neutral-950" />
          </div>
        </div>
      </section>

      {/* FAQ (`$` — @headlessui/react Disclosure) */}
      <section id="faq0" className="pt-24">
        <div className="mx-auto max-w-7xl px-5 py-12 max-[1280px]:max-w-6xl max-md:mt-10 lg:px-0">
          <div className="mx-auto max-w-3xl divide-y-2 divide-slate-200 dark:divide-neutral-800">
            <h2 className="mb-4 text-center text-2xl font-bold text-slate-900 dark:text-white md:text-5xl">
              Frequently asked questions
            </h2>
            <dl className="mt-12 space-y-6 divide-y divide-slate-200 dark:divide-neutral-800">
              {FAQ_ITEMS.map((item) => (
                <Disclosure as="div" key={item.question} className="pt-12">
                  {({ open }) => (
                    <>
                      <dt className="text-lg">
                        <DisclosureButton className="flex w-full items-start justify-between text-left text-slate-400">
                          <span className="text-xl font-bold text-slate-900 dark:text-white">
                            {item.question}
                          </span>
                          <span className="ml-6 flex h-7 items-center dark:text-white">
                            <IconChevronDown
                              className={cn(
                                open ? "-rotate-180" : "rotate-0",
                                "h-6 w-6 transform transition-transform duration-200"
                              )}
                              aria-hidden="true"
                            />
                          </span>
                        </DisclosureButton>
                      </dt>
                      <DisclosurePanel as="dd" className="mt-4 pr-12">
                        <p className="text-base text-slate-700 dark:text-white/80">
                          {item.answer}
                        </p>
                      </DisclosurePanel>
                    </>
                  )}
                </Disclosure>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Bottom Orange-100 CTA Section (`b`) */}
      <section className="mt-16 flex items-center justify-center px-4 pb-24 pt-12 sm:pb-32 lg:px-0">
        <div className="flex w-full max-w-7xl flex-col items-center justify-center space-y-10 rounded-[32px] bg-orange-100 px-6 py-14 sm:rounded-[45px] sm:px-10 sm:py-20 lg:w-[80%] lg:flex-row lg:space-x-24 lg:space-y-0 lg:py-24">
          <div className="flex flex-col items-center lg:w-[350px] lg:items-start xl:w-[560px]">
            <p className="mb-6 text-center text-3xl font-semibold leading-tight text-black sm:mb-8 sm:text-[40px] lg:text-start xl:text-7xl">
              The only link in bio you need
            </p>
            <p className="max-w-[260px] text-center text-sm text-slate-700 md:max-w-full lg:text-start xl:text-2xl">
              Share all your experience with the help of the single
            </p>
          </div>

          <div className="flex w-full flex-col items-center justify-center space-y-5 lg:w-auto">
            <p className="text-center text-xl font-medium text-black sm:text-2xl">
              Try now, it‘s free
            </p>
            <HandDrawnArrowSvg width={59} height={85} />
            <Link
              href="/signup"
              className="inline-flex w-full max-w-[290px] items-center justify-center gap-2 whitespace-nowrap rounded-[44px] bg-black px-5 py-3.5 text-lg font-medium text-white transition hover:bg-neutral-800 sm:px-6 sm:py-4 sm:text-xl lg:w-[290px] lg:text-2xl"
            >
              <span>Start my Portfolio</span>
              <IconArrowRight className="h-5 w-5 shrink-0 sm:h-6 sm:w-6 lg:h-7 lg:w-7" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-800/80 bg-neutral-900 px-5 py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 px-4 sm:px-5 md:flex-row lg:px-0">
          <div className="flex flex-col items-center gap-3 text-center md:items-start md:text-left">
            <PagebuildWordmark />
            <p className="text-sm text-neutral-400">
              © {new Date().getFullYear()} Pagebuild. Built for digital
              creatives. Developed by{" "}
              <a
                href="https://x.com/muntasirarafatx"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-neutral-200 underline decoration-neutral-600 underline-offset-4 transition hover:text-white hover:decoration-white"
              >
                Moon
              </a>
              .
            </p>
          </div>

          <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium text-neutral-300">
            <Link href="/page/privacy" className="transition hover:text-white">
              Privacy
            </Link>
            <Link href="/page/terms" className="transition hover:text-white">
              Terms
            </Link>
            <Link href="/page/refund" className="transition hover:text-white">
              Refund
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
