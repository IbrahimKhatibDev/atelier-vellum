"use client";

import { useCart } from "@/context/CartContext";
import { HERO_SUITE_PRODUCT, SUITE_PIECES } from "@/lib/catalog";

export function SuiteContents() {
  const { addItem, openCart } = useCart();

  const handleAddSuite = () => {
    addItem(HERO_SUITE_PRODUCT);
    openCart();
  };

  return (
    <section
      id="craft"
      aria-labelledby="craft-heading"
      className="scroll-mt-16 border-t border-[#2c2420]/10 bg-[#f5f2eb] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        {/* Section header */}
        <div className="max-w-2xl">
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.24em] text-[#8b7246]">
            What&apos;s Inside the Suite
          </p>
          <h2
            id="craft-heading"
            className="mt-3 font-serif text-4xl font-normal leading-[1.1] tracking-tight text-[#2c2420] sm:text-5xl"
          >
            Four Tactile Elements, Composed by Hand
          </h2>
          <p className="mt-4 font-sans text-sm leading-relaxed text-[#6b5e57] sm:text-base">
            Every Pressed Botanical Suite is assembled in small seasonal runs
            using cylinder-mold cotton rag paper, natural mineral pigments, and
            solid brass hardware meant to outlast decades of correspondence.
          </p>
        </div>

        {/* Two-column editorial showcase + 4-piece breakdown */}
        <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
          {/* Showcase visual + secondary suite CTA */}
          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[#2c2420]/10 bg-[#fbf9f5] p-4 shadow-[0_12px_36px_rgba(44,36,32,0.05)] sm:p-5">
              <div className="overflow-hidden rounded-xl bg-[#ebe5da]">
                <img
                  src="/images/end-frame.jpg"
                  alt="Overhead flat-lay of The Pressed Botanical Suite featuring cotton deckle cards, dusty mauve envelopes, solid brass seal, letter opener, raw silk ribbon, and pressed florals"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>

              <div className="mt-5 px-1 pb-1">
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <p className="font-sans text-[10px] font-medium uppercase tracking-[0.22em] text-[#8b7246]">
                      {HERO_SUITE_PRODUCT.subtitle}
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-normal text-[#2c2420]">
                      {HERO_SUITE_PRODUCT.name}
                    </h3>
                  </div>
                  <span className="font-sans text-lg font-medium tabular-nums text-[#2c2420]">
                    ${HERO_SUITE_PRODUCT.price}
                  </span>
                </div>

                <p className="mt-2.5 font-sans text-xs leading-relaxed text-[#6b5e57] sm:text-sm">
                  {HERO_SUITE_PRODUCT.description}
                </p>

                <button
                  type="button"
                  onClick={handleAddSuite}
                  className="mt-5 w-full cursor-pointer rounded-full border border-[#2c2420] bg-transparent px-6 py-3 font-sans text-xs font-medium uppercase tracking-[0.18em] text-[#2c2420] transition-colors hover:bg-[#2c2420] hover:text-[#fbf9f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b7246] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fbf9f5]"
                >
                  Add Complete Suite · ${HERO_SUITE_PRODUCT.price}
                </button>
              </div>
            </div>
          </div>

          {/* 4-piece craftsmanship list */}
          <div className="space-y-5 lg:col-span-7">
            {SUITE_PIECES.map((piece) => (
              <article
                key={piece.number}
                className="rounded-2xl border border-[#2c2420]/10 bg-[#fbf9f5] p-6 transition-colors hover:border-[#2c2420]/20 sm:p-8"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-7">
                  <span
                    aria-hidden="true"
                    className="font-serif text-4xl font-light leading-none tracking-tight text-[#9c7a82] sm:text-5xl"
                  >
                    {piece.number}
                  </span>

                  <div className="flex-1">
                    <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#8b7246]">
                      {piece.spec}
                    </p>
                    <h3 className="mt-1.5 font-serif text-2xl font-normal text-[#2c2420] sm:text-[1.75rem]">
                      {piece.title}
                    </h3>
                    <p className="mt-2.5 font-sans text-sm leading-relaxed text-[#6b5e57]">
                      {piece.description}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default SuiteContents;
