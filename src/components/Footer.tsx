"use client";

import { useCart } from "@/context/CartContext";

export function Footer() {
  const { count, openCart } = useCart();

  return (
    <footer className="border-t border-[#2c2420]/10 bg-[#fbf9f5] py-14 text-[#2c2420] sm:py-16">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
          <div className="max-w-md">
            <p className="font-sans text-[10px] font-medium uppercase tracking-[0.24em] text-[#8b7246]">
              Botanical Paper &amp; Brass Studio
            </p>
            <p className="mt-2 font-serif text-3xl font-normal tracking-[0.06em] text-[#2c2420]">
              Sun &amp; Moon
            </p>
            <p className="mt-3 font-sans text-xs leading-relaxed text-[#6b5e57] sm:text-sm">
              Small-batch correspondence suites pulled from 100% cotton rag,
              paired with unlacquered brass seals, naturally dyed habotai silk,
              and seasonal pressed florals.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
            <a
              href="#suites"
              className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#6b5e57] transition-colors hover:text-[#2c2420] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b7246]"
            >
              Suites
            </a>
            <a
              href="#craft"
              className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#6b5e57] transition-colors hover:text-[#2c2420] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b7246]"
            >
              Craft
            </a>
            <a
              href="#collection"
              className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#6b5e57] transition-colors hover:text-[#2c2420] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b7246]"
            >
              Collection
            </a>
            <button
              type="button"
              onClick={openCart}
              className="cursor-pointer font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#8b7246] transition-colors hover:text-[#2c2420] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b7246]"
            >
              Bag ({count})
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-[#2c2420]/10 pt-6 font-sans text-[11px] text-[#6b5e57] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Sun &amp; Moon Stationery. All rights reserved.</p>
          <p>Plastic-free linen packaging · Crafted for unhurried letters</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
