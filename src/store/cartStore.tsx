import React, {createContext, useContext, useMemo, useReducer} from 'react';

export interface CartItem {
  id: string;
  name: string;
  /** Price in minor units (paise) to avoid float errors. */
  unitPrice: number;
  quantity: number;
  isVeg: boolean;
}

export interface CartState {
  items: CartItem[];
}

export type CartAction =
  | {type: 'ADD'; item: Omit<CartItem, 'quantity'>; quantity?: number}
  | {type: 'INCREMENT'; id: string}
  | {type: 'DECREMENT'; id: string}
  | {type: 'REMOVE'; id: string}
  | {type: 'CLEAR'};

export const MAX_QTY_PER_ITEM = 20;

export const initialCartState: CartState = {items: []};

export const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case 'ADD': {
      const qty = Math.max(1, Math.floor(action.quantity ?? 1));
      const existing = state.items.find(i => i.id === action.item.id);
      if (existing) {
        return {
          items: state.items.map(i =>
            i.id === existing.id
              ? {...i, quantity: Math.min(i.quantity + qty, MAX_QTY_PER_ITEM)}
              : i,
          ),
        };
      }
      return {items: [...state.items, {...action.item, quantity: Math.min(qty, MAX_QTY_PER_ITEM)}]};
    }
    case 'INCREMENT':
      return {
        items: state.items.map(i =>
          i.id === action.id ? {...i, quantity: Math.min(i.quantity + 1, MAX_QTY_PER_ITEM)} : i,
        ),
      };
    case 'DECREMENT':
      return {
        items: state.items
          .map(i => (i.id === action.id ? {...i, quantity: i.quantity - 1} : i))
          .filter(i => i.quantity > 0),
      };
    case 'REMOVE':
      return {items: state.items.filter(i => i.id !== action.id)};
    case 'CLEAR':
      return initialCartState;
    default:
      return state;
  }
};

export const selectItemCount = (s: CartState): number =>
  s.items.reduce((n, i) => n + i.quantity, 0);

export const selectSubtotal = (s: CartState): number =>
  s.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

export const formatPrice = (minorUnits: number): string => `₹${(minorUnits / 100).toFixed(2)}`;

interface CartContextValue {
  state: CartState;
  dispatch: React.Dispatch<CartAction>;
  itemCount: number;
  subtotal: number;
}

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [state, dispatch] = useReducer(cartReducer, initialCartState);
  const value = useMemo(
    () => ({state, dispatch, itemCount: selectItemCount(state), subtotal: selectSubtotal(state)}),
    [state],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = (): CartContextValue => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
};
