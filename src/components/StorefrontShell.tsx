"use client";

import { useCallback } from "react";
import { CartProvider, useCart } from "@/context/CartContext";
import { HERO_SUITE_PRODUCT } from "@/lib/catalog";
import { Navbar } from "@/components/Navbar";
import { ScrollUnboxingHero } from "@/components/ScrollUnboxingHero";
import { SuiteContents } from "@/components/SuiteContents";
import { CollectionGrid } from "@/components/CollectionGrid";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";

export interface StorefrontShellProps {
  frameCount: number;
}

function StorefrontContent({ frameCount }: StorefrontShellProps) {
  const { addItem, openCart } = useCart();

  const handleAddSuite = useCallback(() => {
    addItem(HERO_SUITE_PRODUCT);
    openCart();
  }, [addItem, openCart]);

  return (
    <div className="min-h-screen bg-[#f5f2eb] text-[#2c2420]">
      <Navbar />
      <main>
        <ScrollUnboxingHero
          frameCount={frameCount}
          onAddSuite={handleAddSuite}
        />
        <SuiteContents />
        <CollectionGrid />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}

export function StorefrontShell({ frameCount }: StorefrontShellProps) {
  return (
    <CartProvider>
      <StorefrontContent frameCount={frameCount} />
    </CartProvider>
  );
}

export default StorefrontShell;
