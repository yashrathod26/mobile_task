import { getJSON, setJSON, StorageKeys } from '@/core/storage/storage';
import { logger } from '@/core/logging/logger';

export interface FeatureFlags {
  enableShopWishlist: boolean;
  enableHealthRecordsExport: boolean;
  enableConsultationVideo: boolean;
  enableBiometricAuth: boolean;
  enableNewCheckout: boolean;
}

const DEFAULT_FLAGS: FeatureFlags = {
  enableShopWishlist: true,
  enableHealthRecordsExport: false,
  enableConsultationVideo: false,
  enableBiometricAuth: true,
  enableNewCheckout: true,
};

class FeatureFlagService {
  private flags: FeatureFlags = { ...DEFAULT_FLAGS };

  load(): FeatureFlags {
    this.flags = getJSON(StorageKeys.FEATURE_FLAGS, DEFAULT_FLAGS);
    return this.flags;
  }

  save(flags: Partial<FeatureFlags>) {
    this.flags = { ...this.flags, ...flags };
    setJSON(StorageKeys.FEATURE_FLAGS, this.flags);
    logger.info('Feature flags updated', { flags: this.flags });
  }

  isEnabled(flag: keyof FeatureFlags): boolean {
    return this.flags[flag] ?? false;
  }

  getAll(): FeatureFlags {
    return { ...this.flags };
  }

  async fetchRemote(url: string): Promise<void> {
    if (!url) return;
    try {
      const response = await fetch(url);
      const remote = await response.json();
      this.save(remote);
    } catch (error) {
      logger.warn('Failed to fetch remote feature flags', { error: String(error) });
    }
  }
}

export const featureFlags = new FeatureFlagService();
