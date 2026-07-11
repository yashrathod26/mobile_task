import { useCartStore } from '@/modules/shop/store/cartStore';

beforeEach(() => {
  useCartStore.setState({ items: [] });
});

describe('Cart Store', () => {
  it('adds items to cart', () => {
    const { addItem, items } = useCartStore.getState();
    addItem({
      productId: 'prod-1',
      name: 'Ashwagandha',
      price: 299,
      imageColor: '#E8F5E9',
    });
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().items[0].quantity).toBe(1);
  });

  it('increments quantity for existing items', () => {
    const store = useCartStore.getState();
    const item = {
      productId: 'prod-1',
      name: 'Ashwagandha',
      price: 299,
      imageColor: '#E8F5E9',
    };
    store.addItem(item);
    store.addItem(item);
    expect(useCartStore.getState().items[0].quantity).toBe(2);
  });

  it('calculates total correctly', () => {
    const store = useCartStore.getState();
    store.addItem({
      productId: 'prod-1',
      name: 'Item A',
      price: 100,
      imageColor: '#fff',
    }, 2);
    store.addItem({
      productId: 'prod-2',
      name: 'Item B',
      price: 200,
      imageColor: '#fff',
    });
    expect(useCartStore.getState().getTotal()).toBe(400);
  });

  it('removes item when quantity reaches zero', () => {
    const store = useCartStore.getState();
    store.addItem({
      productId: 'prod-1',
      name: 'Item',
      price: 100,
      imageColor: '#fff',
    });
    store.updateQuantity('prod-1', 0);
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('clears cart', () => {
    const store = useCartStore.getState();
    store.addItem({
      productId: 'prod-1',
      name: 'Item',
      price: 100,
      imageColor: '#fff',
    });
    store.clearCart();
    expect(useCartStore.getState().items).toHaveLength(0);
  });
});
