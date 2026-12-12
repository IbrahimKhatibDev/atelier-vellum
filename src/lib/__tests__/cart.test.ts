import { describe, expect, it } from "vitest";
import {
  cartReducer,
  getCartCount,
  getCartSubtotal,
  type CartItem,
} from "@/lib/cart";

const suiteItem: Omit<CartItem, "quantity"> = {
  id: "pressed-botanical-suite",
  name: "The Pressed Botanical Suite",
  subtitle: "Complete 12-Piece Unboxing Set",
  price: 68,
  image: "/images/end-frame.jpg",
};

const waxSealItem: Omit<CartItem, "quantity"> = {
  id: "heirloom-brass-wax-seal-kit",
  name: "Heirloom Brass Wax Seal Kit",
  subtitle: "Engraved Atelier Vellum Stamp + Opener",
  price: 36,
  image: "/frames/frame_0068.webp",
};

describe("cartReducer", () => {
  it("adds a new item with quantity 1", () => {
    const next = cartReducer([], { type: "ADD", item: suiteItem });

    expect(next).toEqual([{ ...suiteItem, quantity: 1 }]);
  });

  it("merges duplicate ADD calls by incrementing quantity", () => {
    const once = cartReducer([], { type: "ADD", item: suiteItem });
    const twice = cartReducer(once, { type: "ADD", item: suiteItem });

    expect(twice).toHaveLength(1);
    expect(twice[0]?.quantity).toBe(2);
  });

  it("increments and decrements quantity, removing the item when quantity reaches 0", () => {
    const initial: CartItem[] = [
      { ...suiteItem, quantity: 2 },
      { ...waxSealItem, quantity: 1 },
    ];

    const incremented = cartReducer(initial, {
      type: "INCREMENT",
      id: waxSealItem.id,
    });
    expect(incremented.find((item) => item.id === waxSealItem.id)?.quantity).toBe(2);

    const decrementedOnce = cartReducer(initial, {
      type: "DECREMENT",
      id: suiteItem.id,
    });
    expect(decrementedOnce.find((item) => item.id === suiteItem.id)?.quantity).toBe(1);

    const removedAtZero = cartReducer(decrementedOnce, {
      type: "DECREMENT",
      id: suiteItem.id,
    });
    expect(removedAtZero).toEqual([{ ...waxSealItem, quantity: 1 }]);
  });

  it("supports REMOVE and CLEAR actions", () => {
    const initial: CartItem[] = [
      { ...suiteItem, quantity: 2 },
      { ...waxSealItem, quantity: 1 },
    ];

    const afterRemove = cartReducer(initial, {
      type: "REMOVE",
      id: suiteItem.id,
    });
    expect(afterRemove).toEqual([{ ...waxSealItem, quantity: 1 }]);

    const afterClear = cartReducer(initial, { type: "CLEAR" });
    expect(afterClear).toEqual([]);
  });
});

describe("cart selectors", () => {
  it("computes exact getCartCount and getCartSubtotal", () => {
    const items: CartItem[] = [
      { ...suiteItem, quantity: 2 },
      { ...waxSealItem, quantity: 3 },
    ];

    expect(getCartCount([])).toBe(0);
    expect(getCartSubtotal([])).toBe(0);
    expect(getCartCount(items)).toBe(5);
    expect(getCartSubtotal(items)).toBe(68 * 2 + 36 * 3);
  });
});
