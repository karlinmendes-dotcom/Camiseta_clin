import { Link } from "react-router-dom";
import {
  motion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowRightIcon,
  StarIcon,
  GlobeAmericasIcon,
  ShieldCheckIcon,
  ArrowDownIcon
} from "@heroicons/react/24/outline";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import ProductGrid from "../components/products/ProductGrid";

// --- 1. GRAIN TEXTURE (Adds "Film" feel) ---
const GrainOverlay = () => (
  <div className="pointer-events-none fixed inset-0 z-50 opacity-[0.03] mix-blend-overlay">
    <svg className="h-full w-full">
      <filter id="noiseFilter">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.8"
          numOctaves="3"
          stitchTiles="stitch"
        />
      </filter>
      <rect width="100%" height="100%" filter="url(#noiseFilter)" />
    </svg>
  </div>
);

// --- 2. MARQUEE COMPONENT ---
const Marquee = ({ text, reverse = false }) => {
  return (
    <div className="relative flex overflow-hidden border-y border-white/10 bg-black py-3 select-none">
      <motion.div
        className="flex whitespace-nowrap"
        animate={{ x: reverse ? ["-50%", "0%"] : ["0%", "-50%"] }}
        transition={{ repeat: Infinity, ease: "linear", duration: 20 }}
      >
        {[...Array(4)].map((_, i) => (
          <span key={i} className="mx-4 text-xs font-mono uppercase tracking-[0.3em] text-zinc-500">
            {text} <span className="text-white mx-2">•</span>
          </span>
        ))}
      </motion.div>
      <div className="absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-black to-transparent z-10"></div>
      <div className="absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-black to-transparent z-10"></div>
    </div>
  );
};

const Home = () => {
  const featured = useQuery(api.products.featured, { limit: 4 });
  const featuredProducts = featured ?? [];
  const loading = featured === undefined;

  const { scrollY } = useScroll();
  const yParallax = useTransform(scrollY, [0, 1000], [0, 300]);
  const opacityHero = useTransform(scrollY, [0, 500], [1, 0]);

  return (
    <div className="relative bg-black text-white selection:bg-white selection:text-black font-sans">
      <GrainOverlay />

      {/* --- HERO SECTION: Brutalist / Cinematic --- */}
      <section className="relative h-screen w-full overflow-hidden border-b border-white/10">
        {/* Neutral animated background (replaces the old brand video) */}
        <motion.div
          style={{ y: yParallax }}
          className="absolute inset-0 z-0"
        >
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:48px_48px]" />
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full bg-zinc-800/25 blur-[140px]" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black" />
        </motion.div>

        {/* Hero Content */}
        <motion.div
          style={{ opacity: opacityHero }}
          className="relative z-20 h-full flex flex-col justify-between px-6 md:px-12 py-12 max-w-[1800px] mx-auto"
        >
          {/* Top Bar */}
          <div className="flex justify-between items-start border-b border-white/20 pb-6">
            <div className="flex flex-col">
              {/* CUSTOMIZE: replace with your catalog / collection label */}
              <span className="font-mono text-xs text-zinc-400 uppercase tracking-widest">Catalog</span>
              <span className="font-bold text-white uppercase tracking-wider">New Season</span>
            </div>
            <div className="flex flex-col text-right">
              {/* CUSTOMIZE: replace with your location or remove */}
              <span className="font-mono text-xs text-zinc-400 uppercase tracking-widest">Location</span>
              <span className="font-bold text-white uppercase tracking-wider">Your City</span>
            </div>
          </div>

          {/* Main Title */}
          <div className="flex flex-col md:flex-row items-end justify-between gap-10 mb-12">
            <div className="flex flex-col">
              {/* CUSTOMIZE: hero headlines — keep them as neutral placeholders */}
              <h1 className="text-[14vw] leading-[0.8] font-black tracking-tighter text-white mix-blend-difference">
                YOUR
              </h1>
              <h1 className="text-[14vw] leading-[0.8] font-black tracking-tighter text-transparent stroke-text ml-10 md:ml-32">
                STORY
              </h1>
              <style>{`.stroke-text { -webkit-text-stroke: 2px white; }`}</style>
            </div>

            {/* CTA Block */}
            <div className="md:mb-8 flex flex-col items-start gap-6 max-w-sm">
              {/* CUSTOMIZE: hero tagline */}
              <p className="text-zinc-300 text-sm leading-relaxed font-mono border-l border-white/30 pl-4">
                / 01 — A CLEAN FOUNDATION. <br />
                STRUCTURE, QUALITY AND SERVICE. <br />
                READY FOR YOUR BRAND.
              </p>
              <Link
                to="/products"
                className="group flex items-center gap-4 bg-white text-black px-8 py-4 text-sm font-bold uppercase tracking-widest hover:bg-zinc-200 transition-all"
              >
                Browse Products
                <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-20 animate-bounce">
          <ArrowDownIcon className="w-6 h-6 text-white/50" />
        </div>
      </section>

      {/* --- MARQUEE DIVIDER --- */}
      <Marquee text="QUALITY • SERVICE • DELIVERY • SUPPORT" />

      {/* --- MANIFESTO GRID --- */}
      <section className="border-b border-white/10 bg-zinc-950">
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/10">
          {/* CUSTOMIZE: feature highlights */}
          <div className="group relative p-12 flex flex-col justify-between min-h-[300px] hover:bg-white/5 transition-colors">
            <div className="flex justify-between items-start">
              <GlobeAmericasIcon className="w-8 h-8 text-zinc-600 group-hover:text-white transition-colors" />
              <span className="font-mono text-xs text-zinc-600">01</span>
            </div>
            <div>
              <h3 className="text-2xl font-black uppercase mb-2">Delivery</h3>
              <p className="text-zinc-500 text-sm max-w-xs">Tracked delivery options for every order.</p>
            </div>
          </div>

          <div className="group relative p-12 flex flex-col justify-between min-h-[300px] hover:bg-white/5 transition-colors">
            <div className="flex justify-between items-start">
              <ShieldCheckIcon className="w-8 h-8 text-zinc-600 group-hover:text-white transition-colors" />
              <span className="font-mono text-xs text-zinc-600">02</span>
            </div>
            <div>
              <h3 className="text-2xl font-black uppercase mb-2">Quality</h3>
              <p className="text-zinc-500 text-sm max-w-xs">Built on a solid foundation — quality you can rely on.</p>
            </div>
          </div>

          <div className="group relative p-12 flex flex-col justify-between min-h-[300px] hover:bg-white/5 transition-colors">
            <div className="flex justify-between items-start">
              <StarIcon className="w-8 h-8 text-zinc-600 group-hover:text-white transition-colors" />
              <span className="font-mono text-xs text-zinc-600">03</span>
            </div>
            <div>
              <h3 className="text-2xl font-black uppercase mb-2">Support</h3>
              <p className="text-zinc-500 text-sm max-w-xs">We are here to help you at every step.</p>
            </div>
          </div>
        </div>
      </section>

      {/* --- SHOP SECTION --- */}
      <section className="py-24 bg-black relative">
        <div className="max-w-[1800px] mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 border-b border-zinc-900 pb-8">
            <div>
              <span className="font-mono text-xs text-purple-500 uppercase tracking-widest block mb-2">/// New Arrivals</span>
              <h2 className="text-5xl md:text-7xl font-black tracking-tighter text-white uppercase">
                Latest
                <br />
                Arrivals
              </h2>
            </div>
            <Link to="/products" className="hidden md:flex items-center gap-2 text-sm font-bold uppercase tracking-widest hover:text-zinc-400 transition-colors">
              View All <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>

          <div className="min-h-[400px]">
            <ProductGrid products={featuredProducts} loading={loading} />
          </div>

          <div className="mt-12 md:hidden text-center">
            <Link to="/products" className="inline-block border border-white px-8 py-3 text-sm font-bold uppercase tracking-widest">
              View All Products
            </Link>
          </div>
        </div>
      </section>

      {/* --- NEWSLETTER --- */}
      <section className="border-t border-white/10 bg-zinc-950">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          <div className="p-12 md:p-24 flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-white/10">
            <h2 className="text-5xl md:text-7xl font-black tracking-tighter uppercase mb-6">
              Join the
              <br />
              <span className="text-transparent stroke-text" style={{ WebkitTextStroke: '1px white' }}>List.</span>
            </h2>
            <p className="text-zinc-400 text-lg max-w-md">
              Get updates on new products and offers. No spam.
            </p>
          </div>

          <div className="p-12 md:p-24 flex flex-col justify-center bg-black">
            <form className="w-full max-w-md mx-auto space-y-6" onSubmit={(e) => e.preventDefault()}>
              <div className="group relative">
                <input
                  type="email"
                  placeholder="ENTER EMAIL"
                  className="w-full bg-transparent border-b-2 border-zinc-800 py-4 text-xl font-bold text-white placeholder-zinc-700 focus:border-white focus:outline-none uppercase transition-colors"
                />
              </div>
              <button className="w-full bg-white text-black py-5 font-black uppercase tracking-widest hover:bg-zinc-200 transition-colors">
                Subscribe
              </button>
              <p className="text-center text-zinc-600 text-xs font-mono">
                BY SUBSCRIBING YOU AGREE TO OUR T&CS.
              </p>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
