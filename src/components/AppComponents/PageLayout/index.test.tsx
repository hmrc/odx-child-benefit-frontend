import React from 'react';
import '@testing-library/jest-dom';
import PageLayout from '.';
import { I18nextProvider, useTranslation } from 'react-i18next';
import { renderHook } from '@testing-library/react';
import { render, screen, waitFor, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

jest.mock('../LanguageToggle', () => () => <div>LanguageToggle</div>);
jest.mock('../../helpers/HideOnMobileView', () => ({
  __esModule: true,
  default: ({ children }: any) => <>{children}</>
}));
jest.mock('hmrc-odx-features-and-functions', () => ({
  __esModule: true,
  withPageTracking: (Component: any) => Component
}));
jest.mock('../../helpers/hooks/HMRCExternalLinks', () => ({
  __esModule: true,
  default: () => ({
    hmrcURL: 'https://hmrc.gov.uk/'
  })
}));
jest.mock('@pega/auth/lib/sdk-auth-manager', () => ({
  getSdkConfig: jest.fn().mockResolvedValue({
    serverConfig: {
      sdkContentServerUrl: 'https://localhost:3502/',
      sdkHmrcURL: 'https://hmrc.gov.uk',
      sdkFeedbackURL: 'https://feedback.example.com/',
      journeyFeedbackEndpoints: {
        '/': 'ODXCHBTESTING',
        '/change-of-bank': 'COB',
        '/hicbc/opt-in': 'HICBC',
        '/education/start': 'Educationstart',
        '/view-proof-entitlement': 'POE',
        '/view-payment-history': 'Paymenthistory'
      }
    },
    mobileApp: {
      mobileAppUserAgent: 'hmrcnextgenconsumer'
    }
  }),
  sdkIsLoggedIn: jest.fn().mockReturnValue(true)
}));

jest.mock('../AppFooter', () => ({
  __esModule: true,
  default: () => <footer data-testid='app-footer' />
}));

jest.mock('hmrc-gds-react-components', () => ({
  HMRCHeader: {
    Root: ({ children }: any) => <header>{children}</header>,
    WidthContainer: ({ children }: any) => <div>{children}</div>,
    LogoContainer: ({ children }: any) => <div>{children}</div>,
    LogoLink: ({ children, ...props }: any) => <a {...props}>{children}</a>,
    LogoImage: () => <span>GOV.UK</span>,
    SignoutNav: ({ children }: any) => <nav>{children}</nav>,
    SignoutLink: ({ children, ...props }: any) => <a {...props}>{children}</a>
  },

  ServiceNavigation: {
    Root: ({ children }: any) => <div>{children}</div>,
    WidthContainer: ({ children }: any) => <div>{children}</div>,
    Container: ({ children }: any) => <div>{children}</div>,
    Name: ({ children }: any) => <div>{children}</div>,
    Link: ({ children, ...props }: any) => <a {...props}>{children}</a>,
    List: ({ children }: any) => <ul data-test-id='service-nav-list'>{children}</ul>,
    Item: ({ children }: any) => <li>{children}</li>
  },

  PhaseBanner: {
    Root: ({ children }: any) => <div>{children}</div>,
    Tag: ({ children }: any) => <span>{children}</span>,
    Text: ({ children }: any) => <span>{children}</span>
  },

  BackLink: ({ text, href, handleBackLink }: any) => (
    <a href={href} onClick={handleBackLink}>
      {text}
    </a>
  ),

  PageTemplate: {
    Root: ({ children }: any) => <div data-testid='page-template'>{children}</div>,
    Header: ({ children }: any) => <div data-testid='page-template-header'>{children}</div>,
    Footer: ({ children }: any) => <footer data-testid='page-template-footer'>{children}</footer>
  },

  Link: ({ children, ...props }: any) => <a {...props}>{children}</a>,
  VisuallyHidden: ({ children }: any) => <span data-testid='visually-hidden'>{children}</span>,
  ResearchBanner: ({ header, signupLink, signupText }: any) => (
    <div>
      <h2>{header}</h2>
      <a href={signupLink}>{signupText}</a>
    </div>
  ),
  GOVUKFooter: {
    Root: ({ children }: any) => <footer>{children}</footer>,
    WidthContainer: ({ children }: any) => <div>{children}</div>,
    Crown: () => <div>Crown</div>,
    Meta: ({ children }: any) => <div>{children}</div>,
    MetaItem: ({ children }: any) => <div>{children}</div>,
    InlineListHeading: ({ children }: any) => <span>{children}</span>,
    InlineList: ({ children }: any) => <ul>{children}</ul>,
    ListItem: ({ children }: any) => <li>{children}</li>,
    Link: ({ children, ...props }: any) => <a {...props}>{children}</a>,
    LicenceLogo: () => <div>LicenceLogo</div>,
    LicenceDescription: ({ children }: any) => <span>{children}</span>,
    LicenceLink: ({ children }: any) => <a>{children}</a>,
    CopyrightLink: ({ children }: any) => <span>{children}</span>
  }
}));

describe('<PageLayout />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const props = {
    handleSignout: jest.fn(),
    appname: 'Test App',
    researchBannerSignupLink: ''
  };

  test('Renders the PageLayout component', async () => {
    let container;
    await act(async () => {
      ({ container } = render(
        <MemoryRouter>
          <PageLayout {...props} />
        </MemoryRouter>
      ));
    });
    // eslint-disable-next-line testing-library/no-node-access
    const appHeaderElement = await waitFor(() => container.querySelector('header'));
    expect(appHeaderElement).toBeInTheDocument();
  });

  it('renders service navigation links when serviceNavigationLinks prop is provided', () => {
    const hmrcURL = 'https://hmrc.gov.uk/';
    const serviceNavigationLinks = [
      { href: `${hmrcURL}personal-account`, label: 'ACCOUNT_HOME', current: true },
      { href: `${hmrcURL}personal-account/messages`, label: 'MESSAGES' },
      { href: `${hmrcURL}track`, label: 'CHECK_PROGRESS' },
      { href: `${hmrcURL}personal-account/profile-and-settings`, label: 'PROFILE_AND_SETTINGS' }
    ];

    render(
      <MemoryRouter>
        <PageLayout {...props} serviceNavigationLinks={serviceNavigationLinks} />
      </MemoryRouter>
    );

    expect(screen.getByTestId('service-nav-list')).toBeInTheDocument();

    serviceNavigationLinks.forEach(({ label }) => {
      expect(screen.getByRole('link', { name: label })).toBeInTheDocument();
    });
  });

  it('does not render service navigation links when serviceNavigationLinks is an empty array', async () => {
    await act(async () => {
      render(
        <MemoryRouter>
          <PageLayout {...props} serviceNavigationLinks={[]} />
        </MemoryRouter>
      );
    });

    expect(screen.queryByTestId('service-nav-list')).not.toBeInTheDocument();
  });

  it('does not render service navigation links when serviceNavigationLinks is not provided', async () => {
    await act(async () => {
      render(
        <MemoryRouter>
          <PageLayout {...props} />
        </MemoryRouter>
      );
    });

    expect(screen.queryByTestId('service-nav-list')).not.toBeInTheDocument();
  });

  it('Display reaserch banner in the PageLayout component if we pass researchBannerSignupLink', async () => {
    const t = renderHook(() => useTranslation());
    await act(async () => {
      render(
        <MemoryRouter>
          <I18nextProvider i18n={t.result.current.i18n}>
            <PageLayout
              handleSignout={() => { }}
              appname='Test App'
              researchBannerSignupLink='https://survey.take-part-in-research.service.gov.uk/jfe/form/SV_74GjifgnGv6GsMC?Source=BannerList_HMRC_Child_benefit_16_19'
            />
          </I18nextProvider>
        </MemoryRouter>
      );
    });

    expect(screen.getByText('Skip to main content')).toBeInTheDocument();
    expect(screen.getByText('Test App')).toBeInTheDocument();
    expect(screen.getByText('GOV.UK')).toBeInTheDocument();
    expect(
      screen.getByText((content, element) => {
        return element?.tagName.toLowerCase() === 'a' && content.includes('feedback');
      })
    ).toBeInTheDocument();
    expect(screen.getByText('Sign out')).toBeInTheDocument();
    expect(screen.getByText('Help make GOV.UK better')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sign up to take part in research (opens in new tab)' })).toHaveAttribute(
      'href',
      'https://survey.take-part-in-research.service.gov.uk/jfe/form/SV_74GjifgnGv6GsMC?Source=BannerList_HMRC_Child_benefit_16_19'
    );
  });
});
