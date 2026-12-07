import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { I18nextProvider, useTranslation } from 'react-i18next';
import { renderHook } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import EducationStartCase from './index';
import PageLayout from '../../components/AppComponents/PageLayout';

const getResearchBannerSignupLinkMock = jest.fn().mockReturnValue('research-link');

jest.mock('../../components/helpers/setPageTitleHelpers', () => ({
  __esModule: true,
  default: jest.fn(),
  registerServiceName: jest.fn()
}));

jest.mock('../../components/helpers/hooks/HMRCExternalLinks', () => ({
  __esModule: true,
  default: jest.fn()
}));

jest.mock('../../components/helpers/utils', () => ({
  __esModule: true,
  checkStatus: jest.fn().mockReturnValue('Open-InProgress'),
  triggerLogout: jest.fn(),
  getServiceShutteredStatus: jest.fn().mockResolvedValue(false),
  getResearchBannerSignupLink: (...args: any[]) => getResearchBannerSignupLinkMock(...args)
}));

jest.mock('../../components/AppComponents/PageLayout', () => ({
  __esModule: true,
  default: ({ appname, researchBannerSignupLink }: any) => (
    <div>
      <span>{appname}</span>
      <span data-testid='research-link'>{researchBannerSignupLink}</span>
    </div>
  )
}));

jest.mock('../../components/AppComponents/AppFooter', () => ({
  __esModule: true,
  default: () => <div>AppFooter</div>
}));

jest.mock('../../components/AppComponents/LanguageToggle', () => ({
  __esModule: true,
  default: () => <div>LanguageToggle</div>
}));

jest.mock('../../components/AppComponents/LoadingSpinner/LoadingWrapper', () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode; }) => <div>{children}</div>
}));
jest.mock('./Landing', () => ({
  __esModule: true,
  default: ({ setShowLandingPage }: any) => {
    React.useEffect(() => {
      setShowLandingPage(false);
    }, [setShowLandingPage]);

    return <button type='button'>Start claim</button>;
  }
}));
jest.mock('../../components/AppComponents/ShutterService/ShutterServicePage', () => ({
  __esModule: true,
  default: () => <div>ShutterServicePage</div>
}));

jest.mock('../../components/AppComponents/SummaryPage', () => ({
  __esModule: true,
  default: () => <div>SummaryPage</div>
}));

jest.mock('../../components/AppComponents/TimeoutPopup', () => ({
  __esModule: true,
  default: () => <div>TimeoutPopup</div>
}));

jest.mock('../../components/AppComponents/TimeoutPopup/timeOutUtils', () => ({
  __esModule: true,
  initTimeout: jest.fn(),
  settingTimerConfig: jest.fn(),
  staySignedIn: jest.fn()
}));

jest.mock('./reuseables/PegaSetup', () => ({
  __esModule: true,
  useStartMashup: jest.fn(() => ({
    showPega: false,
    setShowPega: jest.fn(),
    showResolutionPage: true,
    setShutterServicePage: jest.fn(),
    caseId: 'CASE-123',
    shutterServicePage: false,
    serviceNotAvailable: false,
    assignmentPConnect: null,
    assignmentCancelled: false,
    setAssignmentCancelled: jest.fn(),
    containerClosed: true,
    renderRootComponent: jest.fn(),
    rootProps: {},
    pCoreReady: true
  }))
}));

jest.mock('@pega/auth/lib/sdk-auth-manager', () => ({
  __esModule: true,
  getSdkConfig: jest.fn().mockResolvedValue({
    serverConfig: {
      infinityRestServerUrl: 'https://example.test'
    },
    educationStartConfig: {
      showLanguageToggle: false
    }
  }),
  loginIfNecessary: jest.fn()
}));

(global as any).PCore = {
  getDataPageUtils: jest.fn(() => ({
    getDataAsync: jest.fn().mockResolvedValue({
      data: []
    })
  })),
  getRestClient: jest.fn(() => ({
    invokeCustomRestApi: jest.fn().mockResolvedValue({
      data: {
        data: {
          caseInfo: {
            content: {
              ScreenContent: {
                LocalisedContent: [
                  {
                    Language: 'EN',
                    Content: 'summary content',
                    Title: 'Summary title',
                    Banner: 'summary banner'
                  }
                ]
              }
            }
          }
        }
      }
    })
  })),
  getPubSubUtils: jest.fn(() => ({
    unsubscribe: jest.fn(),
    subscribe: jest.fn()
  })),
  getConstants: jest.fn(() => ({
    APP: { APP: 'ChB' },
    PUB_SUB_EVENTS: {
      CONTAINER_EVENTS: { CLOSE_CONTAINER_ITEM: 'CLOSE_CONTAINER_ITEM' }
    }
  })),
  getStore: jest.fn(() => ({ subscribe: jest.fn() })),
  getContainerUtils: jest.fn(() => ({ getActiveContainerItemContext: jest.fn() })),
  onPCoreReady: jest.fn()
};

describe('<EducationStartCase />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sessionStorage.clear();
  });

  it('passes the research banner signup link to the AppHeader on the resolution screen', async () => {
    const t = renderHook(() => useTranslation());

    render(
      <I18nextProvider i18n={t.result.current.i18n}>
        <MemoryRouter>
          <EducationStartCase />
        </MemoryRouter>
      </I18nextProvider>
    );

    await waitFor(() => {
      expect(document.querySelector('[data-testid="research-link"]')).toBeInTheDocument();
    });
  });
});
