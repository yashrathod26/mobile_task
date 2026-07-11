import React from 'react';
import { NavigationContainer, LinkingOptions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'react-native';
import { useTheme } from '@/core/theme/ThemeContext';
import { TabNavigator } from '@/app/navigation/TabNavigator';
import { SettingsScreen } from '@/app/screens/SettingsScreen';
import { RootStackParamList } from '@/app/navigation/types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['amrut://', 'https://amrut.app'],
  config: {
    screens: {
      MainTabs: {
        screens: {
          Consultation: {
            screens: {
              DoctorDetail: 'doctor/:doctorId',
              UpcomingConsultations: 'bookings',
            },
          },
          Shop: {
            screens: {
              ProductDetail: 'product/:productId',
              Cart: 'cart',
              Checkout: 'checkout',
            },
          },
          HealthRecords: {
            screens: {
              HealthRecords: 'records',
            },
          },
        },
      },
      Settings: 'settings',
    },
  },
};

export function RootNavigator() {
  const { colors, isDark } = useTheme();

  return (
    <NavigationContainer linking={linking}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
        }}>
        <Stack.Screen
          name="MainTabs"
          component={TabNavigator}
          options={{ headerShown: false }}
        />
        <Stack.Screen name="Settings" component={SettingsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
