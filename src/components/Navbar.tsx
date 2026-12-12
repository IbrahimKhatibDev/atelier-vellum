"use client";

import { useCart } from "@/context/CartContext";

const NAV_LINKS = [
  { label: "Suites", href: "#suites" },
  { label: "Craft", href: "#craft" },
  { label: "Collection", href: "#collection" },
] as const;

export function Navbar() {
  const { count, openCart } = useCart();

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[#2c2420]/10 bg-[#f5f2eb]/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 lg:px-8">
        <a
          href="#suites"
          className="font-serif text-xl font-normal tracking-[0.1em] text-[#2c2420] transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b7246] sm:text-2xl"
        >
          Atelier Vellum
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 sm:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-[#6b5e57] transition-colors hover:text-[#2c2420] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b7246]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          onClick={openCart}
          aria-label={`Open shopping bag (${count} ${count === 1 ? "item" : "items"})`}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#2c2420]/15 bg-[#fbf9f5]/90 px-4 py-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-[#2c2420] transition-colors hover:border-[#2c2420]/35 hover:bg-[#fbf9f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b7246]"
        >
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full transition-colors ${
              count > 0 ? "bg-[#9c7a82]" : "bg-[#8b7246]/55"
            }`}
          />
          <span>Bag ({count})</span>
        </button>
      </div>
    </header>
  );
}

export default Navbar;
