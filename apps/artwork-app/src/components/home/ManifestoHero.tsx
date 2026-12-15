"use client";

import React, { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  LayoutGrid,
  Presentation,
  Store,
  Palette,
} from "lucide-react";
import { DEFAULT_COMPANIES, type ProjectCategory } from "@art-work/types";
import { KineticBrushWord, KineticBrushStroke } from "@/components/cinematic/KineticBrushStroke";
import { useShowcaseStore } from "@/store/useShowcaseStore";
import { soundFX } from "@/utils/soundFX";
import { PartnersMarquee } from "./PartnersMarquee";
import { DEFAULT_HERO_CONTENT, type ManifestoHeroProps } from "./types";

export const ManifestoHero = React.memo(function ManifestoHero({
  content = DEFAULT_HERO_CONTENT,
  companies = DEFAULT_COMPANIES,
}: ManifestoHeroProps) {
  const heroImg = content.heroImage || "/assets/images/creative_chief_intake.webp";
  const heroAlt = content.heroImageAlt || "Art Work Event Producer On-Call Intake";

  const locale = useShowcaseStore((s) => s.locale);
  const galleryPage = useShowcaseStore((s) => s.siteContent.galleryPage);
  const projects = useShowcaseStore((s) => s.projects);
  const setActiveCategoryFilter = useShowcaseStore((s) => s.setActiveCategoryFilter);

  const categoryLinks = useMemo(() => {
    const conferencesCount = projects.filter(
      (p) => p.category === "conferences" || p.category === "stage" || p.category === "led"
    ).length;
    const boothsCount = projects.filter((p) => p.category === "booths").length;
    const brandingCount = projects.filter(
      (p) => p.category === "branding" || p.category === "tech"
    ).length;

    return [
      {
        key: "all" as ProjectCategory,
        href: "/gallery",
        label: galleryPage.filterAllLabel || (locale === "ar" ? "كل الأعمال" : "All Projects"),
        count: projects.length,
        icon: LayoutGrid,
        primary: true,
      },
      {
        key: "conferences" as ProjectCategory,
        href: "/gallery?category=conferences",
        label:
          galleryPage.filterConferencesLabel ||
          (locale === "ar" ? "المؤتمرات والفعاليات" : "Conferences & Events"),
        count: conferencesCount,
        icon: Presentation,
        primary: false,
      },
      {
        key: "booths" as ProjectCategory,
        href: "/gallery?category=booths",
        label:
          galleryPage.filterBoothsLabel ||
          (locale === "ar" ? "بوثات المعارض" : "Exhibition Booths"),
        count: boothsCount,
        icon: Store,
        primary: false,
      },
      {
        key: "branding" as ProjectCategory,
        href: "/gallery?category=branding",
        label:
          galleryPage.filterBrandingLabel ||
          (locale === "ar" ? "البراندنج والهوية" : "Branding & Print"),
        count: brandingCount,
        icon: Palette,
        primary: false,
      },
    ];
  }, [galleryPage, projects, locale]);

  return (
    <div className="w-full max-w-[1216px] mx-auto pt-2 sm:pt-5 pb-6 flex flex-col justify-start">
      {/* 2-Column Responsive Hero Grid (Level & Aligned with Studio Canvas) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start">
        {/* Left Column: Headline, Paragraph, Gallery Category Buttons & Metrics */}
        <div className="lg:col-span-6 flex flex-col justify-start">
          {/* Hero Typography Section */}
          <div className="relative mb-2 sm:mb-2.5 max-w-xl">
            <h1 className="font-headline font-black text-2xl xs:text-3xl sm:text-4xl md:text-5xl lg:text-[40px] xl:text-[46px] tracking-[1.5px] leading-[1.08] sm:leading-[1.04] text-black dark:text-white">
              <KineticBrushWord
                variant="wave"
                color="var(--color-primary-yellow, #dcb858)"
                strokeWidth={2.4}
                delay={0.1}
                showBrushTip={false}
                className="[font-kerning:none]"
              >
                {content.headlinePart1}
              </KineticBrushWord>{" "}
              <br />
              <span className="relative inline-block mt-1 sm:mt-1.5">
                {/* Canary Yellow Ink Splash Backdrop */}
                <motion.span
                  initial={{ scaleX: 0, originX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.5, delay: 0.15, ease: "easeOut" }}
                  className="absolute -inset-0.5 sm:-inset-1 bg-yellow-400 -rotate-1 rounded-DEFAULT -z-10 border-2 border-black comic-shadow"
                ></motion.span>
                <span className="text-black relative z-10 px-1.5 sm:px-2.5">{content.headlinePart2}</span>
                {/* Slender Hand-drawn Paintbrush Stroke */}
                <KineticBrushStroke variant="double" color="#111111" strokeWidth={2.0} delay={0.35} showBrushTip={false} />
              </span>
            </h1>
          </div>

          {/* Action Cluster & Info */}
          <div className="space-y-3 sm:space-y-3.5 max-w-xl">
            <p className="font-body text-sm sm:text-base text-black/85 dark:text-zinc-200 leading-relaxed max-w-lg">
              {content.introParagraph}
            </p>

            {/* Direct Gallery Section Buttons */}
            <div className="pt-1">
              <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-black/55 dark:text-zinc-400 mb-2">
                {locale === "ar" ? "تصفح أقسام المعرض مباشرة" : "EXPLORE GALLERY SECTIONS"}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {categoryLinks.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <Link
                      key={cat.key}
                      href={cat.href}
                      onClick={() => {
                        soundFX.playClick();
                        setActiveCategoryFilter(cat.key);
                      }}
                      className={`group flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border-2 transition-all duration-150 cursor-pointer active:scale-[0.98] ${
                        cat.primary
                          ? "bg-yellow-400 hover:bg-yellow-300 text-black border-black comic-shadow hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none"
                          : "bg-white dark:bg-[#161622] hover:bg-yellow-400 dark:hover:bg-yellow-400 text-black dark:text-white hover:text-black dark:hover:text-black border-black dark:border-zinc-700 hover:border-black dark:hover:border-black comic-shadow-sm hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none"
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <Icon className="w-4 h-4 shrink-0 stroke-[2.2]" />
                        <span className="font-headline font-black text-xs sm:text-[13px] truncate">
                          {cat.label}
                        </span>
                      </span>
                      <span className="flex items-center gap-1.5 shrink-0">
                        {cat.count > 0 && (
                          <span
                            className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md ${
                              cat.primary
                                ? "bg-black/15 text-black"
                                : "bg-black/8 dark:bg-white/10 group-hover:bg-black/15 text-black/80 dark:text-zinc-300 group-hover:text-black"
                            }`}
                          >
                            {cat.count}
                          </span>
                        )}
                        <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100" />
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Milestone Badges */}
            <div className="grid grid-cols-3 gap-2 pt-1 max-w-md">
              {(content.metrics || DEFAULT_HERO_CONTENT.metrics).map((badge, idx) => (
                <motion.div
                  key={`${badge.label}-${idx}`}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: 0.1 + idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className="border-2 border-black dark:border-zinc-700 bg-white dark:bg-[#151520] p-2 sm:p-2.5 rounded-DEFAULT comic-shadow-sm text-center"
                >
                  <div className="font-headline font-black text-sm sm:text-base md:text-lg text-black dark:text-white">
                    {badge.num}
                  </div>
                  <div className="text-[8px] sm:text-[9px] font-headline font-bold text-black/70 dark:text-zinc-400 uppercase mt-0.5">
                    {badge.label}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Visual: Clean, Modern Edge-to-Edge Artwork (Immediate LCP Paint) */}
        <div className="lg:col-span-6 relative w-full pt-1">
          <div className="relative overflow-hidden rounded-2xl aspect-[16/10] min-h-[220px] sm:min-h-[270px] lg:min-h-[320px] xl:min-h-[360px] flex items-center justify-center shadow-2xl">
            <Image
              src={heroImg}
              alt={heroAlt}
              fill
              priority
              fetchPriority="high"
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 45vw"
              className="object-cover object-center rounded-2xl"
              unoptimized={heroImg.startsWith("http") || heroImg.startsWith("data:")}
            />
          </div>
        </div>
      </div>

      {/* SECTION 02: PARTNERS & CLIENT NETWORK TICKER */}
      <PartnersMarquee
        companies={companies}
        partnersBadge={content.partnersBadge}
        partnersHeadlinePrefix={content.partnersHeadlinePrefix}
        partnersHeadlineHighlight={content.partnersHeadlineHighlight}
        starburstText={content.starburstText}
      />
    </div>
  );
});
