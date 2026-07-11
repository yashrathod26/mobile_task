/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';

jest.mock('@/app/navigation/RootNavigator', () => ({
  RootNavigator: () => null,
}));

jest.mock('@/app/providers/AppProviders', () => ({
  AppProviders: ({ children }: { children: React.ReactNode }) => children,
}));

jest.mock('@/shared/components/OfflineBanner', () => ({
  OfflineBanner: () => null,
}));

import App from '../src/app/App';

test('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});
