/**
 * End-to-end user flow test: Shop → Add to Cart → Checkout
 *
 * Tests the complete shopping journey from product selection to order placement.
 */
import { useCartStore } from '@/modules/shop/store/cartStore';
import { generateProduct } from '@/data/generators/products';
import { sortProducts } from '@/data/generators/products';

describe('E2E: Shop purchase flow', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] });
  });

  it('completes full shop-to-checkout flow', () => {
    // Step 1: User browses products (simulated with generated data)
    const allProducts = Array.from({ length: 100 }, (_, i) => generateProduct(i));
    const sortedByRating = sortProducts(allProducts, 'rating');
    const topProduct = sortedByRating[0];
    const secondProduct = sortedByRating[1];

    expect(topProduct.rating).toBeGreaterThanOrEqual(secondProduct.rating);

    // Step 2: User adds products to cart
    const store = useCartStore.getState();
    store.addItem({
      productId: topProduct.id,
      name: topProduct.name,
      price: topProduct.price,
      imageColor: topProduct.imageColor,
    }, 2);

    store.addItem({
      productId: secondProduct.id,
      name: secondProduct.name,
      price: secondProduct.price,
      imageColor: secondProduct.imageColor,
    });

    // Step 3: Verify cart state
    const cart = useCartStore.getState();
    expect(cart.items).toHaveLength(2);
    expect(cart.getItemCount()).toBe(3);

    const expectedTotal = topProduct.price * 2 + secondProduct.price;
    expect(cart.getTotal()).toBe(expectedTotal);

    // Step 4: User updates quantity
    cart.updateQuantity(topProduct.id, 1);
    expect(useCartStore.getState().getItemCount()).toBe(2);

    // Step 5: User proceeds to checkout (calculates shipping)
    const subtotal = useCartStore.getState().getTotal();
    const shipping = subtotal > 500 ? 0 : 49;
    const orderTotal = subtotal + shipping;
    expect(orderTotal).toBeGreaterThan(0);

    // Step 6: User places order (clears cart)
    useCartStore.getState().clearCart();
    expect(useCartStore.getState().items).toHaveLength(0);
    expect(useCartStore.getState().getTotal()).toBe(0);
  });
});
