import * as Keychain from 'react-native-keychain';
import { logger } from '@/core/logging/logger';

const SERVICE_NAME = 'com.amrut.secure';

export async function setSecureItem(key: string, value: string): Promise<boolean> {
  try {
    await Keychain.setGenericPassword(key, value, { service: `${SERVICE_NAME}.${key}` });
    return true;
  } catch (error) {
    logger.error('Failed to store secure item', { key, error: String(error) });
    return false;
  }
}

export async function getSecureItem(key: string): Promise<string | null> {
  try {
    const credentials = await Keychain.getGenericPassword({ service: `${SERVICE_NAME}.${key}` });
    if (credentials) {
      return credentials.password;
    }
    return null;
  } catch (error) {
    logger.error('Failed to retrieve secure item', { key, error: String(error) });
    return null;
  }
}

export async function removeSecureItem(key: string): Promise<void> {
  try {
    await Keychain.resetGenericPassword({ service: `${SERVICE_NAME}.${key}` });
  } catch (error) {
    logger.error('Failed to remove secure item', { key, error: String(error) });
  }
}
