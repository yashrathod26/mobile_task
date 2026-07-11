import React, { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/core/theme/ThemeContext';
import { Card } from '@/shared/components/Card';
import { Button } from '@/shared/components/Button';
import { EmptyState } from '@/shared/components/EmptyState';
import { useCartStore } from '@/modules/shop/store/cartStore';
import { formatCurrency } from '@/shared/utils/format';
import { ShopStackParamList } from '@/app/navigation/types';

export function CartScreen() {
  const { t } = useTranslation();
  const { colors, typography, spacing } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<ShopStackParamList>>();
  const items = useCartStore(s => s.items);
  const updateQuantity = useCartStore(s => s.updateQuantity);
  const getTotal = useCartStore(s => s.getTotal);

  const renderItem = useCallback(
    ({ item }: { item: typeof items[0] }) => (
      <Card style={{ marginBottom: spacing.sm }}>
        <View style={styles.row}>
          <View style={[styles.thumb, { backgroundColor: item.imageColor }]} />
          <View style={styles.info}>
            <Text style={[typography.label, { color: colors.text }]} numberOfLines={2}>
              {item.name}
            </Text>
            <Text style={[typography.bodySmall, { color: colors.primary }]}>
              {formatCurrency(item.price)}
            </Text>
          </View>
          <View style={styles.qty}>
            <Pressable
              onPress={() => updateQuantity(item.productId, item.quantity - 1)}
              accessibilityLabel="Decrease quantity">
              <Text style={styles.qtyBtn}>−</Text>
            </Pressable>
            <Text style={[typography.label, { color: colors.text }]}>{item.quantity}</Text>
            <Pressable
              onPress={() => updateQuantity(item.productId, item.quantity + 1)}
              accessibilityLabel="Increase quantity">
              <Text style={styles.qtyBtn}>+</Text>
            </Pressable>
          </View>
        </View>
      </Card>
    ),
    [colors, typography, spacing, updateQuantity],
  );

  if (items.length === 0) {
    return <EmptyState title={t('shop.emptyCart')} />;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlashList
        data={items}
        renderItem={renderItem}
        keyExtractor={item => item.productId}
        contentContainerStyle={{ padding: spacing.md }}
      />
      <View style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <Text style={[typography.h3, { color: colors.text }]}>
          {t('shop.total')}: {formatCurrency(getTotal())}
        </Text>
        <Button
          title={t('shop.checkout')}
          onPress={() => navigation.navigate('Checkout')}
          style={{ marginTop: spacing.sm }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  thumb: { width: 50, height: 50, borderRadius: 8 },
  info: { flex: 1, marginLeft: 12 },
  qty: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  qtyBtn: { fontSize: 20, padding: 4 },
  footer: { padding: 16, borderTopWidth: 1 },
});
