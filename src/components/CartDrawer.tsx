"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useCart } from "@/context/CartContext";

const FREE_SHIPPING_THRESHOLD = 75;

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
  ).filter(
    (element) =>
      element.getAttribute("aria-hidden") !== "true" &&
      (element.offsetWidth > 0 ||
        element.offsetHeight > 0 ||
        element.getClientRects().length > 0)
  );
}

export function CartDrawer() {
  const {
    items,
    count,
    subtotal,
    isOpen,
    closeCart,
    increment,
    decrement,
    remove,
    clear,
  } = useCart();

  const [checkoutSubmitted, setCheckoutSubmitted] = useState(false);
  const dialogRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) {
      setCheckoutSubmitted(false);
      return;
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const frameId = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeCart();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const dialogEl = dialogRef.current;
      if (!dialogEl) {
        return;
      }

      const focusables = getFocusableElements(dialogEl);
      if (focusables.length === 0) {
        event.preventDefault();
        dialogEl.focus();
        return;
      }

      const firstFocusable = focusables[0];
      const lastFocusable = focusables[focusables.length - 1];
      const activeEl = document.activeElement;
      const isInsideDialog =
        activeEl instanceof HTMLElement && dialogEl.contains(activeEl);

      if (!isInsideDialog) {
        event.preventDefault();
        (event.shiftKey ? lastFocusable : firstFocusable).focus();
        return;
      }

      if (event.shiftKey) {
        if (activeEl === firstFocusable || activeEl === dialogEl) {
          event.preventDefault();
          lastFocusable.focus();
        }
      } else if (activeEl === lastFocusable) {
        event.preventDefault();
        firstFocusable.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;

      const previousFocus = previousFocusRef.current;
      if (previousFocus && previousFocus.isConnected) {
        previousFocus.focus();
      }
    };
  }, [isOpen, closeCart]);

  if (!isOpen) {
    return null;
  }

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - subtotal
  );
  const shippingProgress = Math.min(
    100,
    Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );
  const hasFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={closeCart}
        className="cart-backdrop-enter fixed inset-0 bg-[#2c2420]/35 backdrop-blur-sm"
      />

      {/* Slide-over drawer */}
      <aside
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="cart-drawer-enter relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#2c2420]/12 bg-[#f5f2eb] text-[#2c2420] shadow-[-16px_0_48px_rgba(44,36,32,0.14)] focus:outline-none"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#2c2420]/10 px-6 py-5">
          <div>
            <p className="font-sans text-[10px] font-medium uppercase tracking-[0.22em] text-[#8b7246]">
              Sun &amp; Moon Atelier
            </p>
            <h2
              id={titleId}
              className="mt-0.5 font-serif text-2xl font-normal tracking-tight text-[#2c2420]"
            >
              Your Bag{" "}
              <span className="text-lg text-[#6b5e57]">({count})</span>
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeCart}
            aria-label="Close bag"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#2c2420]/15 bg-[#fbf9f5] text-sm text-[#2c2420] transition-colors hover:border-[#2c2420]/35 hover:bg-[#fbf9f5]/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b7246]"
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>

        {/* Complimentary shipping progress bar */}
        <div className="border-b border-[#2c2420]/10 bg-[#fbf9f5]/70 px-6 py-3.5">
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="font-sans text-[#6b5e57]">
              {subtotal === 0
                ? "Complimentary shipping over $75"
                : hasFreeShipping
                  ? "Complimentary shipping unlocked"
                  : `Add $${remainingForFreeShipping} more for complimentary shipping`}
            </span>
            <span className="font-sans text-[11px] font-medium tabular-nums text-[#8b7246]">
              {shippingProgress}%
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#2c2420]/10">
            <div
              className={`h-full rounded-full transition-all duration-300 ease-out ${
                hasFreeShipping ? "bg-[#8b7246]" : "bg-[#9c7a82]"
              }`}
              style={{ width: `${shippingProgress}%` }}
            />
          </div>
        </div>

        {/* Line items / Empty state */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="max-w-xs rounded-2xl border border-[#2c2420]/10 bg-[#fbf9f5] px-7 py-9">
                <p className="font-sans text-[10px] font-medium uppercase tracking-[0.24em] text-[#8b7246]">
                  Empty Vessel
                </p>
                <h3 className="mt-2 font-serif text-2xl font-normal text-[#2c2420]">
                  Your bag is currently empty
                </h3>
                <p className="mt-2 font-sans text-xs leading-relaxed text-[#6b5e57]">
                  Select The Pressed Botanical Suite or pair individual brass
                  and cotton stationery pieces to begin.
                </p>
                <button
                  type="button"
                  onClick={closeCart}
                  className="mt-6 inline-flex cursor-pointer items-center justify-center rounded-full border border-[#2c2420]/20 bg-[#f5f2eb] px-5 py-2.5 font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-[#2c2420] transition-colors hover:border-[#2c2420]/40 hover:bg-[#ebe5da] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b7246]"
                >
                  Explore the Collection
                </button>
              </div>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex gap-4 rounded-2xl border border-[#2c2420]/10 bg-[#fbf9f5] p-4 transition-colors hover:border-[#2c2420]/20"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-20 w-24 shrink-0 rounded-xl border border-[#2c2420]/10 bg-[#ebe5da] object-cover"
                  />

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-serif text-lg leading-snug font-normal text-[#2c2420]">
                          {item.name}
                        </h3>
                        <p className="mt-0.5 truncate font-sans text-xs text-[#6b5e57]">
                          {item.subtitle}
                        </p>
                      </div>
                      <p className="shrink-0 font-sans text-sm font-medium tabular-nums text-[#2c2420]">
                        ${item.price * item.quantity}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-full border border-[#2c2420]/15 bg-[#f5f2eb]">
                        <button
                          type="button"
                          onClick={() => {
                            setCheckoutSubmitted(false);
                            decrement(item.id);
                          }}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-l-full text-xs text-[#2c2420] transition-colors hover:bg-[#2c2420]/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b7246]"
                        >
                          −
                        </button>
                        <span
                          aria-live="polite"
                          className="min-w-[1.75rem] text-center font-sans text-xs font-medium tabular-nums text-[#2c2420]"
                        >
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setCheckoutSubmitted(false);
                            increment(item.id);
                          }}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-r-full text-xs text-[#2c2420] transition-colors hover:bg-[#2c2420]/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b7246]"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setCheckoutSubmitted(false);
                          remove(item.id);
                        }}
                        aria-label={`Remove ${item.name}`}
                        className="cursor-pointer font-sans text-[11px] uppercase tracking-[0.16em] text-[#6b5e57] underline decoration-[#2c2420]/20 underline-offset-4 transition-colors hover:text-[#2c2420] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b7246]"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-[#2c2420]/10 bg-[#fbf9f5] px-6 py-5">
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-[#6b5e57]">
                <span className="font-sans text-xs uppercase tracking-[0.16em]">
                  Shipping
                </span>
                <span className="font-sans text-xs">
                  {hasFreeShipping ? "Complimentary" : "Calculated at checkout"}
                </span>
              </div>
              <div className="flex items-baseline justify-between pt-1">
                <span className="font-serif text-xl text-[#2c2420]">
                  Subtotal
                </span>
                <span className="font-sans text-lg font-medium tabular-nums text-[#2c2420]">
                  ${subtotal}
                </span>
              </div>
            </div>

            {checkoutSubmitted && (
              <div
                role="status"
                aria-live="polite"
                className="mt-4 rounded-xl border border-[#8b7246]/30 bg-[#f5f2eb] px-4 py-3 text-xs leading-relaxed text-[#2c2420]"
              >
                <p className="font-medium text-[#8b7246]">
                  Order Summary Prepared ({count}{" "}
                  {count === 1 ? "piece" : "pieces"} · ${subtotal})
                </p>
                <p className="mt-1 text-[#6b5e57]">
                  Demo storefront — ready to connect to Shopify Storefront API
                  or Stripe Checkout.
                </p>
              </div>
            )}

            <div className="mt-4 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setCheckoutSubmitted(true)}
                className="w-full cursor-pointer rounded-full bg-[#2c2420] px-6 py-3.5 font-sans text-xs font-medium uppercase tracking-[0.18em] text-[#fbf9f5] transition-colors hover:bg-[#433731] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b7246] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fbf9f5]"
              >
                Proceed to Checkout
              </button>

              <button
                type="button"
                onClick={() => {
                  setCheckoutSubmitted(false);
                  clear();
                }}
                className="cursor-pointer py-1 font-sans text-[11px] uppercase tracking-[0.16em] text-[#6b5e57] transition-colors hover:text-[#2c2420] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b7246]"
              >
                Clear Bag
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

export default CartDrawer;
