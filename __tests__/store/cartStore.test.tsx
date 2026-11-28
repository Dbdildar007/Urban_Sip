import React from 'react';
import {act, renderHook} from '@testing-library/react-native';
import {
  CartProvider,
  MAX_QTY_PER_ITEM,
  cartReducer,
  formatPrice,
  initialCartState,
  selectItemCount,
  selectSubtotal,
  useCart,
} from '../../src/store/cartStore';

const mojito = {id: 'mojito', name: 'Mint Mojito', unitPrice: 34900, isVeg: true};
const wings = {id: 'wings', name: 'Smoked Wings', unitPrice: 42900, isVeg: false};

describe('cartReducer', () => {
  it('adds new items and merges duplicates', () => {
    let s = cartReducer(initialCartState, {type: 'ADD', item: mojito});
    s = cartReducer(s, {type: 'ADD', item: mojito, quantity: 2});
    expect(s.items).toHaveLength(1);
    expect(s.items[0].quantity).toBe(3);
  });

  it('caps quantity per item', () => {
    let s = cartReducer(initialCartState, {type: 'ADD', item: mojito, quantity: 99});
    expect(s.items[0].quantity).toBe(MAX_QTY_PER_ITEM);
    s = cartReducer(s, {type: 'INCREMENT', id: 'mojito'});
    expect(s.items[0].quantity).toBe(MAX_QTY_PER_ITEM);
    s = cartReducer(s, {type: 'ADD', item: mojito});
    expect(s.items[0].quantity).toBe(MAX_QTY_PER_ITEM);
  });

  it('decrements and removes at zero', () => {
    let s = cartReducer(initialCartState, {type: 'ADD', item: mojito});
    s = cartReducer(s, {type: 'DECREMENT', id: 'mojito'});
    expect(s.items).toHaveLength(0);
  });

  it('removes, clears and ignores unknown actions', () => {
    let s = cartReducer(initialCartState, {type: 'ADD', item: mojito});
    s = cartReducer(s, {type: 'ADD', item: wings});
    s = cartReducer(s, {type: 'REMOVE', id: 'mojito'});
    expect(s.items.map(i => i.id)).toEqual(['wings']);
    expect(cartReducer(s, {type: 'CLEAR'}).items).toEqual([]);
    expect(cartReducer(s, {type: 'NOPE'} as never)).toBe(s);
  });

  it('computes totals in minor units', () => {
    let s = cartReducer(initialCartState, {type: 'ADD', item: mojito, quantity: 2});
    s = cartReducer(s, {type: 'ADD', item: wings});
    expect(selectItemCount(s)).toBe(3);
    expect(selectSubtotal(s)).toBe(34900 * 2 + 42900);
    expect(formatPrice(selectSubtotal(s))).toBe('₹1127.00');
  });
});

describe('useCart', () => {
  it('works inside the provider', async () => {
    const wrapper = ({children}: {children: React.ReactNode}) => (
      <CartProvider>{children}</CartProvider>
    );
    const {result} = await renderHook(() => useCart(), {wrapper});
    await act(async () => result.current.dispatch({type: 'ADD', item: wings, quantity: 2}));
    expect(result.current.itemCount).toBe(2);
    expect(result.current.subtotal).toBe(85800);
  });

  it('throws outside the provider', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    await expect(renderHook(() => useCart())).rejects.toThrow(
      'useCart must be used within CartProvider',
    );
  });
});
