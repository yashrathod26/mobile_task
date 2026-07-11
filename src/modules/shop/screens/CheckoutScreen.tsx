import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/core/theme/ThemeContext';
import { useToast } from '@/core/toast/ToastContext';
import { Card } from '@/shared/components/Card';
import { Button } from '@/shared/components/Button';
import { useCartStore } from '@/modules/shop/store/cartStore';
import { formatCurrency } from '@/shared/utils/format';

export function CheckoutScreen() {
  const { t } = useTranslation();
  const { colors, typography, spacing } = useTheme();
  const { showToast } = useToast();
  const items = useCartStore(s => s.items);
  const getTotal = useCartStore(s => s.getTotal);
  const clearCart = useCartStore(s => s.clearCart);

  const subtotal = getTotal();
  const shipping = subtotal > 500 ? 0 : 49;
  const total = subtotal + shipping;

  const handlePlaceOrder = () => {
    clearCart();
    showToast('Order placed successfully!', 'success');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, padding: spacing.md }]}>
      <Text style={[typography.h2, { color: colors.text, marginBottom: spacing.md }]}>
        {t('shop.checkout')}
      </Text>

      <Card>
        <Text style={[typography.h3, { color: colors.text, marginBottom: spacing.sm }]}>
          Order Summary
        </Text>
        {items.map(item => (
          <View key={item.productId} style={styles.row}>
            <Text style={[typography.bodySmall, { color: colors.text, flex: 1 }]}>
              {item.name} x{item.quantity}
            </Text>
            <Text style={[typography.bodySmall, { color: colors.text }]}>
              {formatCurrency(item.price * item.quantity)}
            </Text>
          </View>
        ))}
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.row}>
          <Text style={[typography.body, { color: colors.textSecondary }]}>Subtotal</Text>
          <Text style={[typography.body, { color: colors.text }]}>{formatCurrency(subtotal)}</Text>
        </View>
        <View style={styles.row}>
          <Text style={[typography.body, { color: colors.textSecondary }]}>Shipping</Text>
          <Text style={[typography.body, { color: colors.text }]}>
            {shipping === 0 ? 'FREE' : formatCurrency(shipping)}
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.row}>
          <Text style={[typography.h3, { color: colors.text }]}>{t('shop.total')}</Text>
          <Text style={[typography.h3, { color: colors.primary }]}>{formatCurrency(total)}</Text>
        </View>
      </Card>

      <Button title="Place Order" onPress={handlePlaceOrder} style={{ marginTop: spacing.lg }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  divider: { height: 1, marginVertical: 12 },
});
