export type Environment = 'development' | 'staging' | 'production';

interface EnvConfig {
  ENV: Environment;
  API_BASE_URL: string;
  API_TIMEOUT_MS: number;
  MOCK_FAILURE_RATE: number;
  MOCK_SLOW_NETWORK_MS: number;
  ENABLE_LOGGING: boolean;
  FEATURE_FLAGS_REMOTE_URL: string;
}

const ENV = (__DEV__ ? 'development' : 'production') as Environment;

const configs: Record<Environment, EnvConfig> = {
  development: {
    ENV: 'development',
    API_BASE_URL: 'https://api.amrut.dev',
    API_TIMEOUT_MS: 10000,
    MOCK_FAILURE_RATE: 0.05,
    MOCK_SLOW_NETWORK_MS: 500,
    ENABLE_LOGGING: true,
    FEATURE_FLAGS_REMOTE_URL: '',
  },
  staging: {
    ENV: 'staging',
    API_BASE_URL: 'https://api-staging.amrut.com',
    API_TIMEOUT_MS: 15000,
    MOCK_FAILURE_RATE: 0.02,
    MOCK_SLOW_NETWORK_MS: 300,
    ENABLE_LOGGING: true,
    FEATURE_FLAGS_REMOTE_URL: 'https://config.amrut.com/flags',
  },
  production: {
    ENV: 'production',
    API_BASE_URL: 'https://api.amrut.com',
    API_TIMEOUT_MS: 15000,
    MOCK_FAILURE_RATE: 0,
    MOCK_SLOW_NETWORK_MS: 0,
    ENABLE_LOGGING: false,
    FEATURE_FLAGS_REMOTE_URL: 'https://config.amrut.com/flags',
  },
};

export const env = configs[ENV];
