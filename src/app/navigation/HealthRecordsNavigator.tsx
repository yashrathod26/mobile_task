import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HealthRecordsScreen } from '@/modules/health-records/screens/HealthRecordsScreen';
import { HealthRecordsStackParamList } from '@/app/navigation/types';

const Stack = createNativeStackNavigator<HealthRecordsStackParamList>();

export function HealthRecordsNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HealthRecords" component={HealthRecordsScreen} />
    </Stack.Navigator>
  );
}
