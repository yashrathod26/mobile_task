import { featureFlags } from '@/core/feature-flags/featureFlags';

describe('Feature Flags', () => {
  beforeEach(() => {
    featureFlags.save({
      enableShopWishlist: true,
      enableHealthRecordsExport: false,
      enableConsultationVideo: false,
      enableBiometricAuth: true,
      enableNewCheckout: true,
    });
  });

  it('returns enabled flags', () => {
    expect(featureFlags.isEnabled('enableShopWishlist')).toBe(true);
    expect(featureFlags.isEnabled('enableHealthRecordsExport')).toBe(false);
  });

  it('updates flags via save', () => {
    featureFlags.save({ enableConsultationVideo: true });
    expect(featureFlags.isEnabled('enableConsultationVideo')).toBe(true);
  });

  it('returns all flags', () => {
    const all = featureFlags.getAll();
    expect(all).toHaveProperty('enableShopWishlist');
    expect(all).toHaveProperty('enableBiometricAuth');
  });
});
