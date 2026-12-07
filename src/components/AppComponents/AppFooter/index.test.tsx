import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter as Router } from 'react-router-dom';
import AppFooter from '.';
import * as deviceDetect from 'react-device-detect';
import { waitFor } from '@testing-library/react';



let mockUA = '';

jest.mock('react-device-detect', () => {
  const actual = jest.requireActual('react-device-detect');

  return {
    ...actual,
    get getUA() {
      return mockUA;
    },
  };
});


jest.mock('@pega/auth/lib/sdk-auth-manager', () => ({
  getSdkConfig: jest.fn().mockResolvedValue({
    serverConfig: {
      sdkContentServerUrl: 'https://localhost:3502/',
      sdkHmrcURL: 'https://hmrc.gov.uk'
    },
    mobileApp: {
      mobileAppUserAgent: 'hmrcnextgenconsumer'
    }
  })
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key })
}));

describe('<AppFooter />', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test('does NOT render footer when SDK UA string is present', async () => {
    mockUA = 'Mozilla/5.0 hmrcnextgenconsumer AppleWebKit/605.1.15';

    render(
      <Router>
        <AppFooter />
      </Router>
    );

    await waitFor(() => {
      expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();
    });
  });

  test('renders footer when SDK UA string is NOT present', async () => {
    mockUA = 'Mozilla/5.0 AppleWebKit/605.1.15';

    render(
      <Router>
        <AppFooter />
      </Router>
    );

    expect(await screen.findByText('SUPPORT_LINKS')).toBeInTheDocument();
  });
});
