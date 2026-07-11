import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/core/theme/ThemeContext';
import { ProductListScreen } from '@/modules/shop/screens/ProductListScreen';
import { ProductDetailScreen } from '@/modules/shop/screens/ProductDetailScreen';
import { CartScreen } from '@/modules/shop/screens/CartScreen';
import { CheckoutScreen } from '@/modules/shop/screens/CheckoutScreen';
import { ShopStackParamList } from '@/app/navigation/types';

const Stack = createNativeStackNavigator<ShopStackParamList>();

export function ShopNavigator() {
  const { colors } = useTheme();
  const { t } = useTranslation();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerShadowVisible: false,
      }}>
      <Stack.Screen
        name="ProductList"
        component={ProductListScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ProductDetail"
        component={ProductDetailScreen}
        options={{ title: 'Product Details' }}
      />
      <Stack.Screen
        name="Cart"
        component={CartScreen}
        options={{ title: t('shop.cart') }}
      />
      <Stack.Screen
        name="Checkout"
        component={CheckoutScreen}
        options={{ title: t('shop.checkout') }}
      />
    </Stack.Navigator>
  );
}
