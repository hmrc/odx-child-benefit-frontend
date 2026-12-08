import React, { createContext } from 'react';
import { render, waitFor, act, screen, configure } from '@testing-library/react';
import '@testing-library/jest-dom';
import { I18nextProvider, useTranslation } from 'react-i18next';
import { mockGetSdkConfigWithBasepath } from '../../../tests/mocks/getSdkConfigMock';
import 'jest-fetch-mock';
import { renderHook } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import UnAuthJourney from '.';

jest.mock('@pega/react-sdk-components/lib/bridge/react_pconnect', () => ({
  __esModule: true,
  default: jest.fn(() => () => <div>MockPConn</div>)
}));
jest.mock('@pega/react-sdk-components/lib/bridge/helpers/sdk_component_map', () => ({
  __esModule: true,
  getSdkComponentMap: jest.fn().mockResolvedValue({})
}));
jest.mock('@pega/react-sdk-components/lib/bridge/Context/StoreContext', () => ({
  __esModule: true,
  default: createContext({})
}));
jest.mock('@pega/react-sdk-components/lib/components/helpers/versionHelpers', () => ({
  __esModule: true,
  compareSdkPCoreVersions: jest.fn()
}));
jest.mock('../../../sdk-local-component-map', () => ({
  __esModule: true,
  default: {}
}));
configure({ testIdAttribute: 'data-test-id' });
jest.mock('hmrc-odx-features-and-functions', () => ({
  ChatBot: () => <div>ChatBot</div>
}));
// Mock global PCore object
(global as any).PCore = {
  getDataPageUtils: jest.fn(() => ({
    getPageDataAsync: jest.fn().mockResolvedValue({})
  })),
  getConstants: jest.fn(() => ({
    APP: {
      APP: 'ChB'
    },
    PUB_SUB_EVENTS: {
      EVENT_CANCEL: 'EVENT_CANCEL',
      EVENT_ASSIGNMENT_FINISHED: 'EVENT_ASSIGNMENT_FINISHED',
      EVENT_CANCEL_ASSIGNMENT: 'EVENT_CANCEL_ASSIGNMENT',
      CASE_EVENTS: {
        END_OF_ASSIGNMENT_PROCESSING: 'END_OF_ASSIGNMENT_PROCESSING'
      }
    }
  })),
  getPubSubUtils: jest.fn(() => ({
    subscribe: jest.fn(),
    unsubscribe: jest.fn(),
    publish: jest.fn()
  }))
};

jest.mock('../../components/AppComponents/PageLayout', () => () => <div>PageLayout</div>);
jest.mock('../../components/AppComponents/AppFooter', () => () => <div>AppFooter</div>);
jest.mock('../../components/AppComponents/LanguageToggle', () => () => <div>LanguageToggle</div>);
jest.mock('../ChildBenefitsClaim/ConfirmationPage', () => () => <div>ConfirmationPage</div>);
jest.mock('../../components/AppComponents/ServiceNotAvailable', () => () => <div>ServiceNotAvailable</div>);
jest.mock('../../components/AppComponents/LoadingSpinner/LoadingWrapper', () => ({ children }: { children: React.ReactNode; }) => (
  <div>
    LoadingWrapper
    {children}
  </div>
));
jest.mock('../../components/AppComponents/ShutterService/ShutterServicePage', () => () => <div>ShutterServicePage</div>);
jest.mock('../../components/AppComponents/TimeoutPopup', () => () => <div>TimeoutPopup</div>);
jest.mock('../../components/helpers/hooks/resetFocus', () => ({
  __esModule: true,
  default: () => null
}));
jest.mock('../../components/helpers/hooks/useChatBotSession', () => ({
  __esModule: true,
  default: () => null
}));
jest.mock('../../components/helpers/setPageTitleHelpers', () => ({
  __esModule: true,
  default: () => null,
  registerServiceName: jest.fn()
}));
jest.mock('../../components/helpers/utils', () => ({
  __esModule: true,
  getServiceShutteredStatus: jest.fn().mockResolvedValue(false),
  scrollToTop: jest.fn(),
  triggerLogout: jest.fn(),
  getResearchBannerSignupLink: jest.fn().mockReturnValue('research-link'),
  nuanceConfig: jest.fn()
}));
jest.mock('../../components/helpers/languageToggleHelper', () => ({
  loadBundles: jest.fn().mockResolvedValue(undefined)
}));
jest.mock('../../components/helpers/cookie', () => ({
  checkCookie: jest.fn(),
  setCookie: jest.fn()
}));
jest.mock('../../components/AppComponents/TimeoutPopup/timeOutUtils', () => ({
  staySignedIn: jest.fn(),
  clearExistingTimers: jest.fn(),
  initTimeout: jest.fn()
}));
jest.mock('@pega/auth/lib/sdk-auth-manager', () => ({
  getSdkConfig: jest.fn(),
  loginIfNecessary: jest.fn(),
  sdkSetAuthHeader: jest.fn()
}));


describe('<UnAuthJourney />', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    mockGetSdkConfigWithBasepath();

    (global as any).PCore.getDataPageUtils = jest.fn(() => ({
      getPageDataAsync: jest.fn().mockResolvedValue({})
    }));

    (global as any).PCore.getConstants = jest.fn(() => ({
      APP: {
        APP: 'ChB'
      },
      PUB_SUB_EVENTS: {
        EVENT_CANCEL: 'EVENT_CANCEL',
        EVENT_ASSIGNMENT_FINISHED: 'EVENT_ASSIGNMENT_FINISHED',
        EVENT_CANCEL_ASSIGNMENT: 'EVENT_CANCEL_ASSIGNMENT',
        CASE_EVENTS: {
          END_OF_ASSIGNMENT_PROCESSING: 'END_OF_ASSIGNMENT_PROCESSING'
        }
      }
    }));
  });

  beforeEach(() => {
    Object.defineProperty(window, 'performance', {
      writable: true,
      value: {
        getEntriesByType: jest.fn().mockReturnValue([
          { type: 'navigate' },
        ]),
      },
    });
  });


  test('Renders the UnAuthJourney component for education start', async () => {
    const t = renderHook(() => useTranslation());
    render(
      <I18nextProvider i18n={t.result.current.i18n}>
        <MemoryRouter>
          <UnAuthJourney
            casetype="HMRC-ChB-Work-EducationStart"
            journey="educationStart"
            serviceName="EDUCATION_START"
            serviceLink="education/start/ua"
            claimsListApi="D_ClaimantWorkAssignmentEdStartCases"
            cookieFooterParameter='claim-child-benefit'
          />
        </MemoryRouter>
      </I18nextProvider>
    );
    expect(await screen.findByText('PageLayout')).toBeInTheDocument();
  });
  test('Renders the UnAuthJourney component for claim', async () => {
    const t = renderHook(() => useTranslation());
    await act(async () => {
      render(
        <I18nextProvider i18n={t.result.current.i18n}>
          <MemoryRouter
          ><UnAuthJourney
              casetype="HMRC-ChB-Work-Claim"
              journey="claim"
              serviceName="CLAIM_CHILD_BENEFIT"
              serviceLink='ua'
              claimsListApi='D_ClaimantSubmittedChBCases'
              cookieFooterParameter='claim-child-benefit'
            /></MemoryRouter>
        </I18nextProvider>
      );
    });
    expect(await screen.findByText('PageLayout')).toBeInTheDocument();
  });
});
