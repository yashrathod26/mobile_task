import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/core/theme/ThemeContext';
import { DoctorListScreen } from '@/modules/consultation/screens/DoctorListScreen';
import { DoctorDetailScreen } from '@/modules/consultation/screens/DoctorDetailScreen';
import { UpcomingConsultationsScreen } from '@/modules/consultation/screens/UpcomingConsultationsScreen';
import { ConsultationStackParamList } from '@/app/navigation/types';

const Stack = createNativeStackNavigator<ConsultationStackParamList>();

export function ConsultationNavigator() {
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
        name="DoctorList"
        component={DoctorListScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="DoctorDetail"
        component={DoctorDetailScreen}
        options={{ title: 'Doctor Details' }}
      />
      <Stack.Screen
        name="UpcomingConsultations"
        component={UpcomingConsultationsScreen}
        options={{ title: t('consultation.upcoming') }}
      />
    </Stack.Navigator>
  );
}
