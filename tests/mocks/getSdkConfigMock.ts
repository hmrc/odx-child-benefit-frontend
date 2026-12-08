import { getSdkConfig } from '@pega/auth/lib/sdk-auth-manager';

export const mockGetSdkConfig = () => {
  const mockedGetSdkConfig = getSdkConfig as jest.MockedFunction<typeof getSdkConfig>;
  return mockedGetSdkConfig;
};

// Mock with default basepath
export const mockGetSdkConfigWithBasepath = () => {
  const mockedGetSdkConfig = mockGetSdkConfig();
  mockedGetSdkConfig.mockResolvedValue({
    serverConfig: {
      sdkContentServerUrl: 'https://localhost:3502/' ,// Todo: Can be moved to env specific config.
      infinityRestServerUrl: 'https://mocked.infinity.rest.server.url',
      appAlias: 'mockedAppAlias'
    },
    mobileApp: {
      mobileApp_comment:
        'User agent string to test for, before rendering components not provided by the mobile app',
      mobileAppUserAgent: 'hmrcnextgenconsumer',
      mobileApp_comment2: 'Optional configuration for mobile app',
      mobileApp_comment3:
        'If specified, the given URL will be used. If left blank, window.location.origin will be used.',
      mobileAppUrl: '/how-to-claim'
    },
    authConfig: {
      authService: 'gg-dev'
    }
  });
  return mockedGetSdkConfig;
};
