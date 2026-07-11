import React, { useCallback } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRoute, RouteProp } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/core/theme/ThemeContext';
import { useToast } from '@/core/toast/ToastContext';
import { Button } from '@/shared/components/Button';
import { Card } from '@/shared/components/Card';
import { LoadingSpinner } from '@/shared/components/LoadingSpinner';
import { ErrorView } from '@/shared/components/ErrorView';
import { Badge } from '@/shared/components/Badge';
import { useProduct } from '@/modules/shop/hooks/useShop';
import { useCartStore } from '@/modules/shop/store/cartStore';
import { formatCurrency } from '@/shared/utils/format';
import { ShopStackParamList } from '@/app/navigation/types';

export function ProductDetailScreen() {
  const { t } = useTranslation();
  const { colors, typography, spacing } = useTheme();
  const { showToast } = useToast();
  const route = useRoute<RouteProp<ShopStackParamList, 'ProductDetail'>>();
  const { productId } = route.params;
  const addItem = useCartStore(s => s.addItem);

  const { data: product, isLoading, isError, error, refetch } = useProduct(productId);

  const handleAddToCart = useCallback(() => {
    if (!product) return;
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      imageColor: product.imageColor,
    });
    showToast(t('shop.addedToCart'), 'success');
  }, [product, addItem, showToast, t]);

  if (isLoading) return <LoadingSpinner />;
  if (isError || !product) return <ErrorView message={(error as Error)?.message ?? 'Not found'} onRetry={refetch} />;

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={{ padding: spacing.md }}>
        <View style={[styles.image, { backgroundColor: product.imageColor }]} />
        <Card style={{ marginTop: spacing.md }}>
          <Text style={[typography.h2, { color: colors.text }]}>{product.name}</Text>
          <Text style={[typography.bodySmall, { color: colors.textSecondary, marginTop: 4 }]}>
            {product.brand} · {product.category}
          </Text>
          <View style={styles.badges}>
            <Badge label={`⭐ ${product.rating}`} />
            {product.inStock ? (
              <Badge label="In Stock" color={colors.success} />
            ) : (
              <Badge label="Out of Stock" color={colors.error} />
            )}
          </View>
          <Text style={[typography.h2, { color: colors.primary, marginTop: spacing.md }]}>
            {formatCurrency(product.price)}
          </Text>
          {product.originalPrice > product.price && (
            <Text style={[typography.bodySmall, { color: colors.textSecondary, textDecorationLine: 'line-through' }]}>
              {formatCurrency(product.originalPrice)}
            </Text>
          )}
          <Text style={[typography.body, { color: colors.text, marginTop: spacing.md }]}>
            {product.description}
          </Text>
          <Button
            title={t('shop.addToCart')}
            onPress={handleAddToCart}
            disabled={!product.inStock}
            style={{ marginTop: spacing.lg }}
          />
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  image: { height: 200, borderRadius: 12 },
  badges: { flexDirection: 'row', gap: 8, marginTop: 12 },
});
