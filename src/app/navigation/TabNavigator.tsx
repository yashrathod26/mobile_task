import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTranslation } from 'react-i18next';
import Ionicons from '@react-native-vector-icons/ionicons/static';
import { useTheme } from '@/core/theme/ThemeContext';
import { ConsultationNavigator } from '@/app/navigation/ConsultationNavigator';
import { ShopNavigator } from '@/app/navigation/ShopNavigator';
import { HealthRecordsNavigator } from '@/app/navigation/HealthRecordsNavigator';
import { RootTabParamList } from '@/app/navigation/types';
import { useCartStore } from '@/modules/shop/store/cartStore';

const Tab = createBottomTabNavigator<RootTabParamList>();

const TAB_ICONS: Record<
  string,
  {
    focused: React.ComponentProps<typeof Ionicons>['name'];
    unfocused: React.ComponentProps<typeof Ionicons>['name'];
  }
> = {
  Consultation: { focused: 'medkit', unfocused: 'medkit-outline' },
  Shop: { focused: 'bag-handle', unfocused: 'bag-handle-outline' },
  HealthRecords: { focused: 'document-text', unfocused: 'document-text-outline' },
};

function TabIcon({
  label,
  focused,
  color,
  size,
}: {
  label: string;
  focused: boolean;
  color: string;
  size: number;
}) {
  const icons = TAB_ICONS[label] ?? { focused: 'ellipse', unfocused: 'ellipse-outline' };
  return <Ionicons name={focused ? icons.focused : icons.unfocused} size={size} color={color} />;
}

export function TabNavigator() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const cartCount = useCartStore(s => s.getItemCount());

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarIcon: ({ focused, color, size }) => (
          <TabIcon label={route.name} focused={focused} color={color} size={size} />
        ),
        tabBarAccessibilityLabel: route.name,
      })}>
      <Tab.Screen
        name="Consultation"
        component={ConsultationNavigator}
        options={{ tabBarLabel: t('tabs.consultation') }}
      />
      <Tab.Screen
        name="Shop"
        component={ShopNavigator}
        options={{
          tabBarLabel: t('tabs.shop'),
          tabBarBadge: cartCount > 0 ? cartCount : undefined,
        }}
      />
      <Tab.Screen
        name="HealthRecords"
        component={HealthRecordsNavigator}
        options={{ tabBarLabel: t('tabs.records') }}
      />
    </Tab.Navigator>
  );
}
