import React, { memo, useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View, RefreshControl } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/core/theme/ThemeContext';
import { useToast } from '@/core/toast/ToastContext';
import { featureFlags } from '@/core/feature-flags/featureFlags';
import { SearchBar } from '@/shared/components/SearchBar';
import { FilterChip } from '@/shared/components/FilterChip';
import { Card } from '@/shared/components/Card';
import { LoadingSpinner } from '@/shared/components/LoadingSpinner';
import { ErrorView } from '@/shared/components/ErrorView';
import { EmptyState } from '@/shared/components/EmptyState';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { useProducts } from '@/modules/shop/hooks/useShop';
import { useCartStore, useWishlistStore } from '@/modules/shop/store/cartStore';
import { Product, SortOption } from '@/data/generators/products';
import { formatCurrency } from '@/shared/utils/format';
import { ShopStackParamList } from '@/app/navigation/types';

const CATEGORIES = ['Herbs', 'Oils', 'Supplements', 'Churna', 'Syrups', 'Tablets'];
const SORT_OPTIONS: { label: string; value: SortOption }[] = [
  { label: 'Rating', value: 'rating' },
  { label: 'Price ↑', value: 'price_asc' },
  { label: 'Price ↓', value: 'price_desc' },
  { label: 'Name', value: 'name' },
];

const ProductCard = memo(function ProductCard({
  product,
  onPress,
  onAddToCart,
  onToggleWishlist,
  isWishlisted,
}: {
  product: Product;
  onPress: (id: string) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (id: string) => void;
  isWishlisted: boolean;
}) {
  const { colors, typography, spacing } = useTheme();

  return (
    <Pressable onPress={() => onPress(product.id)} accessibilityRole="button">
      <Card style={{ marginBottom: spacing.sm }}>
        <View style={[styles.imagePlaceholder, { backgroundColor: product.imageColor }]}>
          {featureFlags.isEnabled('enableShopWishlist') && (
            <Pressable
              onPress={() => onToggleWishlist(product.id)}
              style={styles.wishlistBtn}
              accessibilityLabel={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}>
              <Text>{isWishlisted ? '❤️' : '🤍'}</Text>
            </Pressable>
          )}
        </View>
        <Text style={[typography.label, { color: colors.text, marginTop: spacing.sm }]} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={[typography.caption, { color: colors.textSecondary }]}>
          {product.brand} · ⭐ {product.rating}
        </Text>
        <View style={styles.priceRow}>
          <Text style={[typography.h3, { color: colors.primary }]}>
            {formatCurrency(product.price)}
          </Text>
          <Pressable
            onPress={() => onAddToCart(product)}
            style={[styles.addBtn, { backgroundColor: colors.primary }]}
            accessibilityLabel="Add to cart">
            <Text style={{ color: colors.textInverse, fontSize: 18 }}>+</Text>
          </Pressable>
        </View>
      </Card>
    </Pressable>
  );
});

export function ProductListScreen() {
  const { t } = useTranslation();
  const { colors, spacing, typography } = useTheme();
  const { showToast } = useToast();
  const navigation = useNavigation<NativeStackNavigationProp<ShopStackParamList>>();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState<SortOption>('rating');
  const debouncedSearch = useDebounce(search);
  const addItem = useCartStore(s => s.addItem);
  const toggleWishlist = useWishlistStore(s => s.toggle);
  const isWishlisted = useWishlistStore(s => s.isWishlisted);

  const filters = useMemo(
    () => ({ search: debouncedSearch, category: category || undefined, sort }),
    [debouncedSearch, category, sort],
  );

  const { data, isLoading, isError, error, fetchNextPage, hasNextPage, isFetchingNextPage, refetch, isRefetching } =
    useProducts(filters);

  const products = useMemo(
    () => data?.pages.flatMap(page => page.data) ?? [],
    [data],
  );

  const handleAddToCart = useCallback(
    (product: Product) => {
      addItem({
        productId: product.id,
        name: product.name,
        price: product.price,
        imageColor: product.imageColor,
      });
      showToast(t('shop.addedToCart'), 'success');
    },
    [addItem, showToast, t],
  );

  const renderItem = useCallback(
    ({ item }: { item: Product }) => (
      <ProductCard
        product={item}
        onPress={id => navigation.navigate('ProductDetail', { productId: id })}
        onAddToCart={handleAddToCart}
        onToggleWishlist={toggleWishlist}
        isWishlisted={isWishlisted(item.id)}
      />
    ),
    [navigation, handleAddToCart, toggleWishlist, isWishlisted],
  );

  if (isLoading) return <LoadingSpinner message={t('common.loading')} />;
  if (isError) return <ErrorView message={(error as Error).message} onRetry={refetch} />;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={{ padding: spacing.md }}>
        <View style={styles.header}>
          <Text style={[typography.h2, { color: colors.text }]}>{t('shop.title')}</Text>
          <Pressable onPress={() => navigation.navigate('Cart')} accessibilityLabel="Cart">
            <Text style={[typography.label, { color: colors.primary }]}>🛒 {t('shop.cart')}</Text>
          </Pressable>
        </View>
        <SearchBar value={search} onChangeText={setSearch} placeholder={t('common.search')} />
        <View style={styles.filters}>
          {CATEGORIES.map(cat => (
            <FilterChip
              key={cat}
              label={cat}
              selected={category === cat}
              onPress={() => setCategory(category === cat ? '' : cat)}
            />
          ))}
        </View>
        <View style={styles.filters}>
          {SORT_OPTIONS.map(opt => (
            <FilterChip
              key={opt.value}
              label={opt.label}
              selected={sort === opt.value}
              onPress={() => setSort(opt.value)}
            />
          ))}
        </View>
      </View>

      <FlashList
        data={products}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        numColumns={2}
        onEndReached={() => hasNextPage && fetchNextPage()}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />
        }
        ListEmptyComponent={<EmptyState title={t('common.noResults')} />}
        ListFooterComponent={isFetchingNextPage ? <LoadingSpinner /> : null}
        contentContainerStyle={{ paddingHorizontal: spacing.sm, paddingBottom: spacing.xl }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  imagePlaceholder: { height: 100, borderRadius: 8, justifyContent: 'flex-end', alignItems: 'flex-end', padding: 4 },
  wishlistBtn: { padding: 4 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  addBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
