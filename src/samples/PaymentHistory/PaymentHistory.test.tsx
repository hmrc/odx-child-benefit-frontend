/* eslint-disable testing-library/no-wait-for-multiple-assertions */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { act } from 'react';
import PaymentHistory from './PaymentHistory';
import { loginIfNecessary, sdkIsLoggedIn } from '@pega/auth/lib/sdk-auth-manager';
import { initTimeout } from '../../components/AppComponents/TimeoutPopup/timeOutUtils';
import PaymentHistoryDatapage from '../../components/interfaces/PaymentHistoryDatapage';
import { MemoryRouter } from 'react-router-dom';

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: {
      language: 'en',
      changeLanguage: jest.fn()
    }
  })
}));

jest.mock('i18next', () => ({
  __esModule: true,
  default: {
    language: 'en',
    changeLanguage: jest.fn(),
    t: (k: string) => k
  },
  t: (k: string) => k
}));

jest.mock('../eventTrackingConfig', () => ({
  callClientActionDataPage: jest.fn()
}));

jest.mock('hmrc-odx-features-and-functions', () => ({
  __esModule: true,
  withPageTracking: (Component: any) => Component
}));
jest.mock('react-router-dom', () => ({
  __esModule: true,
  ...jest.requireActual('react-router-dom'),
  Link: ({ children }: { children: React.ReactNode; }) => <>{children}</>
}));

const mockPageLayout = jest.fn((props: any) => (
  <div>
    <header data-testid='mock-header' />
    <main>{props.children}</main>
  </div>
));
jest.mock('../../components/helpers/hooks/HMRCExternalLinks', () => ({
  __esModule: true,
  default: () => ({
    referrerURL: 'https://www.staging.tax.service.gov.uk/',
    hmrcURL: 'https://www.staging.tax.service.gov.uk/',
    serviceNavigationLinks: [{ label: 'Account home', href: '/personal-account', current: true }]
  })
}));

jest.mock('../../components/AppComponents/PageLayout', () => ({
  __esModule: true,
  default: (props: any) => mockPageLayout(props)
}));
jest.mock('../../components/AppComponents/AppFooter', () => () => <footer />);

jest.mock('../../components/AppComponents/PaymentHistoryComponents/ServiceNotAvailableTryAgain', () => () => (
  <div data-test-id='error-div'>Error Page</div>
));

jest.mock('@pega/auth/lib/sdk-auth-manager', () => ({
  getSdkConfig: jest.fn().mockResolvedValue({
    serverConfig: {
      sdkContentServerUrl: 'https://mocked.content.server.url',
      sdkHmrcURL: 'https://mocked.url',
      infinityRestServerUrl: 'https://mocked.infinity.rest.server.url',
      appAlias: 'mockedAppAlias'
    },
    mobileApp: { mobileAppUserAgent: 'agent' },
    timeoutConfig: {}
  }),
  loginIfNecessary: jest.fn(),
  sdkIsLoggedIn: jest.fn().mockResolvedValue(false)
}));

jest.mock('../../components/AppComponents/TimeoutPopup/timeOutUtils', () => ({
  initTimeout: jest.fn()
}));

describe('PaymentHistory Component', () => {
  const mockGetPageDataAsync = jest.fn();

  const mockApiDataOptedIn: PaymentHistoryDatapage = {
    IsPaymentOptedOut: false,
    HasAward: true,
    PaymentList: [
      { ExpectedCreditingDate: '20240627', Amount: 100.0 },
      { ExpectedCreditingDate: '20240527', Amount: 99.9 },
      { ExpectedCreditingDate: '20240427', Amount: 300.0 },
      { ExpectedCreditingDate: '20240327', Amount: 100.5 },
      { ExpectedCreditingDate: '20240227', Amount: -300.0 },
      { ExpectedCreditingDate: '20240127', Amount: 300.75 },
      { ExpectedCreditingDate: '20231227', Amount: 100.8 }
    ],
    Claimant: {
      pyFirstName: 'Firstname',
      pyFullName: 'Firstname Lastname',
      pyLastName: 'Lastname'
    }
  };

  beforeEach(async () => {
    const containerName = 'TestContainerItem';
    (window as any).PCore = {
      getStore: jest.fn(() => ({
        //  subscribe: jest.fn(),
        getState: jest.fn(() => ({
          data: {
            [containerName]: {
              caseInfo: {
                caseTypeID: 'HMRC-ChB-Work-PaymentHistory'
              }
            }
          }
        }))
      })),
      getRestClient: jest.fn(() => ({
        invokeCustomRestApi: jest.fn().mockResolvedValue({
          data: {
            Shuttered: false
          }
        })
      })),
      getStoreValue: jest.fn(),
      getDataPageUtils: jest.fn(() => ({
        getPageDataAsync: mockGetPageDataAsync
      })),
      getContainerUtils: jest.fn(() => ({
        getActiveContainerItemContext: jest.fn(() => ({
          getCaseInfo: jest.fn(() => ({
            caseType: 'TestCaseType'
          }))
        })),
        getActiveContainerItemName: jest.fn(() => 'TestContainerItem')
      })),
      getConstants: jest.fn(() => ({
        SdkConstellationReady: 'SdkConstellationReady',
        APP: {
          APP: 'mockedApp'
        }
      })),
      onPCoreReady: jest.fn(callback => callback())
    };

    (window as any).myLoadMashup = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('renders loading state initially', async () => {
    await act(async () => {
      render(
        <MemoryRouter>
          <PaymentHistory />
        </MemoryRouter>
      );
    });

    expect(screen.getByText('LOADING')).toBeInTheDocument();
  });

  test('calls loginIfNecessary if user is not logged in', async () => {
    (sdkIsLoggedIn as jest.Mock).mockReturnValue(false);

    await act(async () => {
      render(
        <MemoryRouter>
          <PaymentHistory />
        </MemoryRouter>
      );
    });
    await waitFor(() => expect(loginIfNecessary).toHaveBeenCalled());
  });

  test('does not call loginIfNecessary if user is already logged in', async () => {
    (sdkIsLoggedIn as jest.Mock).mockReturnValue(true);

    await act(async () => {
      render(
        <MemoryRouter>
          <PaymentHistory />
        </MemoryRouter>
      );
    });

    expect(loginIfNecessary).not.toHaveBeenCalled();
  });

  test('initializes timeout on mount', async () => {
    await act(async () => {
      render(
        <MemoryRouter>
          <PaymentHistory />
        </MemoryRouter>
      );
    });

    expect(initTimeout).toHaveBeenCalledWith(expect.any(Function), false, true, false);
  });

  test('renders payment opt-out heading if user has opted out', async () => {
    const mockApiDataOptedOut: PaymentHistoryDatapage = {
      IsPaymentOptedOut: true,
      HasAward: true,
      PaymentList: [
        { ExpectedCreditingDate: '20240627', Amount: 100.0 },
        { ExpectedCreditingDate: '20240527', Amount: 99.9 },
        { ExpectedCreditingDate: '20240427', Amount: 300.0 },
        { ExpectedCreditingDate: '20240327', Amount: 100.5 },
        { ExpectedCreditingDate: '20240227', Amount: -300.0 },
        { ExpectedCreditingDate: '20240127', Amount: 300.75 },
        { ExpectedCreditingDate: '20231227', Amount: 100.8 }
      ],
      Claimant: {
        pyFirstName: 'Firstname',
        pyFullName: 'Firstname Lastname',
        pyLastName: 'Lastname'
      }
    };

    mockGetPageDataAsync.mockResolvedValue(mockApiDataOptedOut);
    await act(async () => {
      render(
        <MemoryRouter>
          <PaymentHistory />
        </MemoryRouter>
      );
    });

    await waitFor(() => {
      expect(mockGetPageDataAsync).toHaveBeenCalled();
      expect(screen.getByText('PAYMENT_HISTORY_HEADING')).toBeInTheDocument();
      expect(screen.getByText('PAYMENT_HISTORY_OPT_OUT_SUB_HEADING_RECEIVED')).toBeInTheDocument();
    });
  });

  test('renders alternative payment heading if user has opted in', async () => {
    mockGetPageDataAsync.mockResolvedValue(mockApiDataOptedIn);
    await act(async () => {
      render(
        <MemoryRouter>
          <PaymentHistory />
        </MemoryRouter>
      );
    });

    await waitFor(() => {
      expect(mockGetPageDataAsync).toHaveBeenCalled();
      expect(screen.getByText('PAYMENT_HISTORY_HEADING')).toBeInTheDocument();
      expect(screen.getByText('PAYMENT_HISTORY_HEADING3')).toBeInTheDocument();
    });
  });

  test('Renders payment table if payment list length > 0', async () => {
    mockGetPageDataAsync.mockResolvedValueOnce(mockApiDataOptedIn);
    await act(async () => {
      render(
        <MemoryRouter>
          <PaymentHistory />
        </MemoryRouter>
      );
    });

    const table = await screen.findByTestId('payment-history-table');
    expect(table).toBeInTheDocument();
  });

  test('Renders next payment component when user has opted in', async () => {
    mockGetPageDataAsync.mockResolvedValueOnce(mockApiDataOptedIn);
    await act(async () => {
      render(
        <MemoryRouter>
          <PaymentHistory />
        </MemoryRouter>
      );
    });

    const nextPaymentComponent = await screen.findByTestId('next-payment-info-div');
    expect(nextPaymentComponent).toBeInTheDocument();
  });

  test('Renders error page when API fails', async () => {
    mockGetPageDataAsync.mockResolvedValue({
      IsAPIError: true
    });
    await act(async () => {
      render(
        <MemoryRouter>
          <PaymentHistory />
        </MemoryRouter>
      );
    });

    const event = new Event('SdkConstellationReady');
    document.dispatchEvent(event);

    await waitFor(() => {
      expect(mockGetPageDataAsync).toHaveBeenCalled();
    });

    const error = await screen.findByTestId('error-div');
    expect(error).toBeInTheDocument();
  });

  test('passes service navigation links to PageLayout', async () => {
    mockGetPageDataAsync.mockResolvedValue(mockApiDataOptedIn);

    await act(async () => {
      render(
        <MemoryRouter>
          <PaymentHistory />
        </MemoryRouter>
      );
    });

    await waitFor(() => {
      expect(mockPageLayout).toHaveBeenCalled();
    });

    const props = mockPageLayout.mock.calls[mockPageLayout.mock.calls.length - 1][0];

    expect(props.serviceNavigationLinks).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          label: 'Account home',
          href: '/personal-account'
        })
      ])
    );
  });

  test('renders claimant full name as caption heading when pyFullName exists', async () => {
    mockGetPageDataAsync.mockResolvedValue(mockApiDataOptedIn);

    await act(async () => {
      render(
        <MemoryRouter>
          <PaymentHistory />
        </MemoryRouter>
      );
    });

    await waitFor(() => {
      expect(screen.getByText('Firstname Lastname')).toBeInTheDocument();
      expect(screen.getByText('PAYMENT_HISTORY_SECTION_IS_FOR')).toBeInTheDocument();
      expect(screen.getByText('PAYMENT_HISTORY_HEADING')).toBeInTheDocument();
    });
  });

  test('does not render caption heading when pyFullName is absent', async () => {
    const mockApiDataNoClaimant: PaymentHistoryDatapage = {
      ...mockApiDataOptedIn,
      Claimant: undefined
    };

    mockGetPageDataAsync.mockResolvedValue(mockApiDataNoClaimant);

    await act(async () => {
      render(
        <MemoryRouter>
          <PaymentHistory />
        </MemoryRouter>
      );
    });

    await waitFor(() => {
      expect(screen.queryByText('PAYMENT_HISTORY_SECTION_IS_FOR')).not.toBeInTheDocument();
      expect(screen.getByText('PAYMENT_HISTORY_HEADING')).toBeInTheDocument();
    });
  });
});
