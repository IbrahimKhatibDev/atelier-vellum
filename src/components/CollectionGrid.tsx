"use client";

import { useCart } from "@/context/CartContext";
import { COLLECTION_PRODUCTS, type Product } from "@/lib/catalog";

export function CollectionGrid() {
  const { addItem, openCart } = useCart();

  const handleAddProduct = (product: Product) => {
    addItem(product);
    openCart();
  };

  return (
    <section
      id="collection"
      aria-labelledby="collection-heading"
      className="scroll-mt-16 border-t border-[#2c2420]/10 bg-[#f5f2eb] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        {/* Section header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.24em] text-[#8b7246]">
              The Autumn Collection
            </p>
            <h2
              id="collection-heading"
              className="mt-3 font-serif text-4xl font-normal leading-[1.1] tracking-tight text-[#2c2420] sm:text-5xl"
            >
              Shop Individual Pieces &amp; Suites
            </h2>
          </div>

          <p className="max-w-xs font-sans text-xs leading-relaxed text-[#6b5e57] sm:text-right sm:text-sm">
            Wrapped in archival tissue and tied with raw silk. Complimentary
            shipping on orders over $75.
          </p>
        </div>

        {/* 4-card product grid */}
        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2">
          {COLLECTION_PRODUCTS.map((product) => (
            <article
              key={product.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#2c2420]/10 bg-[#fbf9f5] transition-all duration-300 hover:border-[#2c2420]/25 hover:shadow-[0_14px_40px_rgba(44,36,32,0.06)]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#ebe5da]">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                {product.badge && (
                  <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full border border-[#9c7a82]/40 bg-[#fbf9f5]/92 px-3 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-[#6d4f56] backdrop-blur-sm">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[#9c7a82]"
                    />
                    {product.badge}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
                <div>
                  <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#8b7246]">
                    {product.subtitle}
                  </p>

                  <div className="mt-1.5 flex items-baseline justify-between gap-4">
                    <h3 className="font-serif text-2xl font-normal leading-snug text-[#2c2420] sm:text-[1.7rem]">
                      {product.name}
                    </h3>
                    <span className="shrink-0 font-sans text-lg font-medium tabular-nums text-[#2c2420]">
                      ${product.price}
                    </span>
                  </div>

                  <p className="mt-3 font-sans text-sm leading-relaxed text-[#6b5e57]">
                    {product.description}
                  </p>

                  <ul className="mt-5 space-y-2 border-t border-[#2c2420]/10 pt-4">
                    {product.details.map((detail) => (
                      <li
                        key={detail}
                        className="flex items-start gap-2.5 font-sans text-xs leading-relaxed text-[#6b5e57]"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#9c7a82]"
                        />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 pt-1">
                  <button
                    type="button"
                    onClick={() => handleAddProduct(product)}
                    className="w-full cursor-pointer rounded-full bg-[#2c2420] px-6 py-3 font-sans text-xs font-medium uppercase tracking-[0.18em] text-[#fbf9f5] transition-colors hover:bg-[#433731] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b7246] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fbf9f5]"
                  >
                    Add to Bag
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CollectionGrid;
