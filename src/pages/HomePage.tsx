import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ArrowRight, Sparkles, Truck, RotateCcw, ShieldCheck } from "lucide-react";
import { getAllProducts, getRailProducts } from "@/services/productService";
import { StudioRail } from "@/components/rail/StudioRail";
import { ProductCard } from "@/components/product/ProductCard";
import { useOverlay } from "@/context/OverlayContext";
import { formatINR } from "@/lib/utils";

const STYLIST_PROMPTS = [
  "Breathable linen for summer office",
  "Relaxed streetwear weekend outfit",
  "Minimal evening piece under ₹4,000",
];

const HERO_PLATES = [
  {
    src: "/images/hero-editorial.jpg",
    alt: "Model wearing Kora Linen Overshirt in raw ecru with charcoal pleated trousers in sunlit architectural studio",
    productId: "kora-linen-overshirt",
    caption: "01 / 03 — Campaign Study",
  },
  {
    src: "/images/w1-front.jpg",
    alt: "Draped Handloom Wrap Coat in warm oat suspended on pale ash wooden hanger",
    productId: "handloom-wrap-coat",
    caption: "02 / 03 — Handloom Outerwear",
  },
  {
    src: "/images/m2-front.jpg",
    alt: "Pleated Twill Gurkha Trouser in charcoal with side buckle adjusters",
    productId: "pleated-gurkha-trouser",
    caption: "03 / 03 — Tailored Foundations",
  },
];

export function HomePage() {
  const { openConcierge, openQuickView } = useOverlay();
  const prefersReduced = useReducedMotion();
  const allProducts = getAllProducts();
  const railProducts = getRailProducts();
  const featured = allProducts.filter((p) => p.trending || p.newArrival).slice(0, 4);

  const [plateIdx, setPlateIdx] = useState(0);

  useEffect(() => {
    if (prefersReduced) return;
    const timer = window.setInterval(() => {
      setPlateIdx((prev) => (prev + 1) % HERO_PLATES.length);
    }, 6200);
    return () => window.clearInterval(timer);
  }, [prefersReduced]);

  const activePlate = HERO_PLATES[plateIdx] ?? HERO_PLATES[0];
  const heroProduct = allProducts.find((p) => p.id === activePlate.productId) ?? allProducts[0];

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6 space-y-6 sm:space-y-8">
      {/* 1. Dominant Editorial Campaign Hero (~78–82% desktop viewport below 64px nav) */}
      <section
        aria-label="KORA editorial campaign"
        className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 lg:min-h-[calc(82vh-4rem)] lg:max-h-[780px]"
      >
        {/* Left Ivory Editorial Plate */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 bg-card border border-line rounded-bento p-7 sm:p-10 lg:p-12 flex flex-col justify-between shadow-soft"
        >
          <div>
            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted mb-6"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
              Issue 01 · Bengaluru &amp; Mumbai
            </motion.p>

            <motion.h1
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-[42px] sm:text-6xl xl:text-[64px] font-medium text-ink leading-[1.01] tracking-[-0.035em] mb-6"
            >
              Dressed for
              <br />
              quiet presence<span className="text-accent">.</span>
            </motion.h1>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.22 }}
              className="text-sm sm:text-base text-ink-secondary leading-relaxed max-w-[44ch] mb-9"
            >
              Unbleached linen overshirts, double-pleat Gurkha twill, and heavyweight cotton shaped for Indian summers and effortless everyday movement.
            </motion.p>

            {/* Primary Shop Now CTA + working AI Stylist drawer trigger */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.28 }}
              className="flex flex-wrap items-center gap-2.5"
            >
              <Link
                to="/shop"
                className="h-12 px-7 rounded-full clay-btn-accent text-white text-sm font-semibold transition-all inline-flex items-center justify-center"
              >
                Shop Now
              </Link>
              <Link
                to="/shop"
                aria-label="Open full KORA collection"
                className="w-12 h-12 rounded-full bg-ink clay-orb-dark text-white hover:bg-accent-aa transition-colors inline-flex items-center justify-center shrink-0"
              >
                <ArrowUpRight size={18} />
              </Link>
              <button
                type="button"
                onClick={() => openConcierge("stylist")}
                className="h-12 px-5 rounded-full border border-line-control bg-card text-ink text-sm font-semibold hover:bg-studio transition-colors inline-flex items-center gap-2"
              >
                <Sparkles size={15} className="text-accent-aa" />
                Try AI Stylist
              </button>
            </motion.div>
          </div>

          {/* Bottom Editorial Index & Service Bar */}
          <div className="mt-10 pt-6 border-t border-line flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <Truck size={14} className="text-ink" /> Free shipping above ₹2,999
              </span>
              <span className="inline-flex items-center gap-1.5">
                <RotateCcw size={14} className="text-ink" /> 14-day exchange
              </span>
            </div>

            {/* Plate switcher controls */}
            <div className="flex items-center gap-1.5" role="group" aria-label="Campaign plates">
              {HERO_PLATES.map((plate, i) => (
                <button
                  key={plate.src}
                  type="button"
                  onClick={() => setPlateIdx(i)}
                  aria-label={`Show campaign plate ${i + 1}`}
                  aria-pressed={i === plateIdx}
                  className={`h-7 px-2.5 rounded-full text-[11px] font-semibold tabular-nums transition-colors ${
                    i === plateIdx
                      ? "bg-ink text-white"
                      : "bg-studio text-ink-secondary hover:text-ink"
                  }`}
                >
                  0{i + 1}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Right Dominant Editorial Photography Card with subtle crossfade + gentle pan */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 relative aspect-[4/5] sm:aspect-[16/13] lg:aspect-auto lg:h-full lg:min-h-[560px] rounded-bento overflow-hidden bg-studio border border-line shadow-soft group"
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={activePlate.src}
              src={activePlate.src}
              alt={activePlate.alt}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 1.035 }}
              animate={prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 w-full h-full object-cover object-top"
            />
          </AnimatePresence>

          {/* Subtle top-left editorial plate stamp (Liquid Glass) */}
          <div className="absolute top-4 left-4 sm:top-5 sm:left-5 px-3 py-1 rounded-full liquid-glass-float text-[11px] font-semibold uppercase tracking-[0.12em] text-ink tabular-nums">
            {activePlate.caption}
          </div>

          {heroProduct && (
            <button
              type="button"
              onClick={() => openQuickView(heroProduct.id)}
              className="absolute left-4 bottom-4 sm:left-5 sm:bottom-5 liquid-glass-float rounded-2xl pl-4 pr-3 py-2.5 flex items-center gap-4 hover:bg-card transition-colors text-left"
            >
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Featured · NO. {heroProduct.number}
                </p>
                <p className="font-display text-sm font-medium text-ink">
                  {heroProduct.name}{" "}
                  <span className="text-ink-secondary font-sans tabular-nums">
                    · {formatINR(heroProduct.price)}
                  </span>
                </p>
              </div>
              <span className="w-9 h-9 rounded-full bg-ink clay-orb-dark text-white flex items-center justify-center shrink-0">
                <ArrowUpRight size={15} />
              </span>
            </button>
          )}
        </motion.div>
      </section>

      {/* 2. Signature Interactive Studio Rail (Roobinium Soul) */}
      <StudioRail products={railProducts} />

      {/* 3. Asymmetric 5-Card Featured Collections Bento (StyleHive Rhythm + Dark Anchor) */}
      <section aria-labelledby="collections-heading" className="space-y-4">
        <div className="flex items-end justify-between gap-4 px-1">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted mb-1">
              Departments
            </p>
            <h2
              id="collections-heading"
              className="font-display text-2xl sm:text-3xl font-medium text-ink tracking-tight"
            >
              Curated collections.
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-sm font-semibold text-ink hover:text-accent-aa inline-flex items-center gap-1 transition-colors"
          >
            View all <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Card 1: Men (tall left) */}
          <Link
            to="/shop?cat=men"
            aria-label="Men collection — 4 pieces"
            className="md:col-span-6 bg-card border border-line rounded-bento p-6 sm:p-7 flex items-center justify-between gap-5 min-h-[220px] shadow-soft group hover:border-line-strong transition-colors"
          >
            <div className="flex flex-col justify-between h-full">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted mb-1.5">
                  04 pieces
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-medium text-ink tracking-tight">
                  Men
                </h3>
                <p className="text-sm text-ink-secondary mt-1 max-w-[22ch]">
                  Linen overshirts, Gurkha twill, and Supima essentials.
                </p>
              </div>
              <span className="mt-6 w-10 h-10 rounded-full bg-studio clay-orb border border-line-strong text-ink group-hover:bg-ink group-hover:text-white group-hover:border-ink transition-colors inline-flex items-center justify-center">
                <ArrowUpRight size={17} />
              </span>
            </div>
            <img
              src="/images/m1-front.jpg"
              alt="Men's linen overshirt"
              className="w-28 sm:w-36 aspect-[3/4] rounded-2xl object-cover bg-studio border border-line shrink-0 group-hover:scale-[1.03] transition-transform duration-300"
            />
          </Link>

          {/* Card 2: Women (tall right) */}
          <Link
            to="/shop?cat=women"
            aria-label="Women collection — 4 pieces"
            className="md:col-span-6 bg-card border border-line rounded-bento p-6 sm:p-7 flex items-center justify-between gap-5 min-h-[220px] shadow-soft group hover:border-line-strong transition-colors"
          >
            <div className="flex flex-col justify-between h-full">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted mb-1.5">
                  04 pieces
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-medium text-ink tracking-tight">
                  Women
                </h3>
                <p className="text-sm text-ink-secondary mt-1 max-w-[22ch]">
                  Handloom wrap coats, wide linen pants, and crisp poplin.
                </p>
              </div>
              <span className="mt-6 w-10 h-10 rounded-full bg-studio clay-orb border border-line-strong text-ink group-hover:bg-ink group-hover:text-white group-hover:border-ink transition-colors inline-flex items-center justify-center">
                <ArrowUpRight size={17} />
              </span>
            </div>
            <img
              src="/images/w1-front.jpg"
              alt="Women's draped handloom wrap coat"
              className="w-28 sm:w-36 aspect-[3/4] rounded-2xl object-cover bg-studio border border-line shrink-0 group-hover:scale-[1.03] transition-transform duration-300"
            />
          </Link>

          {/* Card 3: Streetwear (dark anchor tile for visual rhythm!) */}
          <Link
            to="/shop?cat=streetwear"
            aria-label="Streetwear collection — 4 pieces"
            className="md:col-span-5 bg-ink text-white rounded-bento p-6 sm:p-7 flex items-center justify-between gap-4 min-h-[190px] shadow-soft group"
          >
            <div className="flex flex-col justify-between h-full">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/70 mb-1.5">
                  04 pieces · 260–320 GSM
                </p>
                <h3 className="font-display text-2xl font-medium tracking-tight">
                  Streetwear
                </h3>
                <p className="text-sm text-white/75 mt-1 max-w-[22ch]">
                  Boxy zip hoodies, parachute cargos, and duck canvas.
                </p>
              </div>
              <span className="mt-5 w-10 h-10 rounded-full bg-white text-ink group-hover:bg-accent group-hover:text-white transition-colors inline-flex items-center justify-center">
                <ArrowUpRight size={17} />
              </span>
            </div>
            <img
              src="/images/s1-front.jpg"
              alt="Heavyweight boxy zip hoodie"
              className="w-24 sm:w-28 aspect-[3/4] rounded-2xl object-cover bg-studio shrink-0 group-hover:scale-[1.03] transition-transform duration-300"
            />
          </Link>

          {/* Card 4: New Arrivals */}
          <Link
            to="/shop?filter=new"
            aria-label="New arrivals — 4 pieces"
            className="md:col-span-3 bg-studio border border-line rounded-bento p-6 flex flex-col justify-between min-h-[190px] group hover:border-line-strong transition-colors"
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted mb-1.5">
                Latest drop
              </p>
              <h3 className="font-display text-xl font-medium text-ink">New arrivals</h3>
              <p className="text-sm text-ink-secondary mt-1">
                4 fresh silhouettes cut in small runs.
              </p>
            </div>
            <div className="flex items-center justify-between mt-6">
              <span className="text-xs font-semibold text-ink tabular-nums">04 items</span>
              <span className="w-10 h-10 rounded-full bg-card border border-line-strong text-ink group-hover:bg-ink group-hover:text-white transition-colors inline-flex items-center justify-center">
                <ArrowUpRight size={16} />
              </span>
            </div>
          </Link>

          {/* Card 5: Seasonal Markdowns */}
          <Link
            to="/shop?sale=true"
            aria-label="Seasonal markdowns — 18% off select pieces"
            className="md:col-span-4 bg-card border border-line rounded-bento p-6 flex flex-col justify-between min-h-[190px] group hover:border-status-danger/40 transition-colors"
          >
            <div>
              <p className="inline-flex px-2.5 py-0.5 rounded-full bg-status-danger-bg text-status-danger text-[11px] font-semibold mb-2.5">
                18% off select pieces
              </p>
              <h3 className="font-display text-xl font-medium text-ink">Seasonal markdowns</h3>
              <p className="text-sm text-ink-secondary mt-1">
                Camp collar poplin, sculpted rib dress, and pigment panel tee.
              </p>
            </div>
            <div className="flex items-center justify-between mt-6">
              <span className="text-xs font-semibold text-status-danger tabular-nums">From ₹2,290</span>
              <span className="w-10 h-10 rounded-full bg-studio border border-line-strong text-ink group-hover:bg-status-danger group-hover:text-white group-hover:border-status-danger transition-colors inline-flex items-center justify-center">
                <ArrowUpRight size={16} />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* 4. Curated Highlights 4-Up Grid */}
      <section aria-labelledby="highlights-heading" className="space-y-5 pt-2">
        <div className="flex items-end justify-between gap-4 px-1">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted mb-1">
              Studio selection
            </p>
            <h2
              id="highlights-heading"
              className="font-display text-2xl sm:text-3xl font-medium text-ink tracking-tight"
            >
              Core highlights.
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-sm font-semibold text-ink hover:text-accent-aa inline-flex items-center gap-1 transition-colors"
          >
            Shop all 12 <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. AI Stylist Editorial Strip (replaces garbled old promo banner!) */}
      <section
        aria-labelledby="stylist-banner-heading"
        className="bg-accent-soft border border-accent/20 rounded-bento p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
      >
        <div className="max-w-lg">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-accent-aa mb-2">
            <Sparkles size={13} /> Smart Wardrobe Pairing
          </p>
          <h2
            id="stylist-banner-heading"
            className="font-display text-2xl sm:text-3xl font-medium text-ink tracking-tight mb-2"
          >
            Build a complete look in seconds.
          </h2>
          <p className="text-sm text-ink-secondary leading-relaxed">
            Pick an occasion, fabric mood, or INR budget band — KORA ranks the closest matches across our catalog instantly.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {STYLIST_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => openConcierge("stylist", prompt)}
              className="min-h-[44px] px-4 rounded-full bg-card border border-line-strong text-xs sm:text-sm font-semibold text-accent-aa hover:bg-accent-aa hover:text-white hover:border-accent-aa transition-colors inline-flex items-center gap-1.5 shadow-soft"
            >
              {prompt}
              <ArrowUpRight size={14} />
            </button>
          ))}
        </div>
      </section>

      {/* 6. Quiet Trust & Dispatch Bar */}
      <section
        aria-label="Service assurances"
        className="bg-card border border-line rounded-bento grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-line"
      >
        <div className="p-6 flex items-start gap-3.5">
          <Truck size={20} className="text-ink shrink-0 mt-0.5" />
          <div>
            <h3 className="font-display text-sm font-semibold text-ink">Pan-India express dispatch</h3>
            <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
              2–3 business days in major metros. Enter your 6-digit PIN on any product page.
            </p>
          </div>
        </div>
        <div className="p-6 flex items-start gap-3.5">
          <RotateCcw size={20} className="text-ink shrink-0 mt-0.5" />
          <div>
            <h3 className="font-display text-sm font-semibold text-ink">14-day size exchange</h3>
            <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
              Keep garments unworn with the numbered paper hang-tag intact for easy doorstep pickup.
            </p>
          </div>
        </div>
        <div className="p-6 flex items-start gap-3.5">
          <ShieldCheck size={20} className="text-ink shrink-0 mt-0.5" />
          <div>
            <h3 className="font-display text-sm font-semibold text-ink">Verified fabric weights</h3>
            <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
              Every piece prints its honest GSM and composition — from 135 GSM poplin to 320 GSM terry.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
