export interface CartItem {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  image: string;
  quantity: number;
}

export type CartAction =
  | { type: "ADD"; item: Omit<CartItem, "quantity"> }
  | { type: "INCREMENT"; id: string }
  | { type: "DECREMENT"; id: string }
  | { type: "REMOVE"; id: string }
  | { type: "CLEAR" };

export function cartReducer(state: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case "ADD": {
      const existing = state.find((entry) => entry.id === action.item.id);
      if (existing) {
        return state.map((entry) =>
          entry.id === action.item.id
            ? { ...entry, quantity: entry.quantity + 1 }
            : entry
        );
      }

      return [...state, { ...action.item, quantity: 1 }];
    }

    case "INCREMENT": {
      return state.map((entry) =>
        entry.id === action.id
          ? { ...entry, quantity: entry.quantity + 1 }
          : entry
      );
    }

    case "DECREMENT": {
      return state
        .map((entry) =>
          entry.id === action.id
            ? { ...entry, quantity: entry.quantity - 1 }
            : entry
        )
        .filter((entry) => entry.quantity > 0);
    }

    case "REMOVE": {
      return state.filter((entry) => entry.id !== action.id);
    }

    case "CLEAR": {
      return [];
    }
  }
}

export function getCartCount(items: ReadonlyArray<CartItem>): number {
  return items.reduce((total, item) => total + item.quantity, 0);
}

export function getCartSubtotal(items: ReadonlyArray<CartItem>): number {
  return items.reduce((total, item) => total + item.price * item.quantity, 0);
}
