import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Signout from './Signout';
import { getCookie } from '../../../components/helpers/cookie';

// Mocks
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

jest.mock('../../helpers/hooks/HMRCExternalLinks', () => ({
  __esModule: true,
  default: () => ({
    feedbackURL: 'https://www.hmrc.gov.uk/feedback/',
    journeyFeedbackUrlMapping: {
      '/': 'ODXCHBTESTING',
      '/change-of-bank': 'CHANGEBANK',
      '/hicbc/opt-in': 'HICBCOPTIN',
      '/education/start': 'EDUCATIONSTART',
    },
  }),
}));

jest.mock('../../../components/helpers/cookie', () => ({
  getCookie: jest.fn<string | null, [string]>(),
}));

jest.mock('../PageLayout', () => ({
  __esModule: true,
  default: ({ appname, children }: any) => (
    <div>
      <div>{appname}</div>
      {children}
    </div>
  ),
}));

jest.mock('../../BaseComponents/MainWrapper', () => ({
  __esModule: true,
  default: ({ children }: any) => <div>{children}</div>,
}));

jest.mock('../../helpers/setPageTitleHelpers', () => ({
  __esModule: true,
  default: jest.fn(),
  registerServiceName: jest.fn(),
}));

jest.mock('hmrc-gds-react-components', () => ({
  Heading: ({ children, headingLevel }: any) =>
    React.createElement(`h${headingLevel}`, {}, children),

  SignoutComponent: ({
    heading,
    buttonText,
    signOutText,
    signInHandler,
    extraContent,
  }: any) => (
    <div>
      <h1>{heading}</h1>

      {signOutText && <div>{signOutText}</div>}

      <button type="button" onClick={signInHandler}>
        {buttonText}
      </button>

      {extraContent}
    </div>
  ),
}));

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => {
  const actual = jest.requireActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const renderWithRouter = (ui: React.ReactElement) =>
  render(<MemoryRouter>{ui}</MemoryRouter>);

describe('Signout', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sessionStorage.clear();
  });

  test('renders default signout heading', () => {
    (getCookie as jest.Mock).mockReturnValue('');

    renderWithRouter(<Signout />);

    expect(
      screen.getByRole('heading', {
        level: 1,
      })
    ).toHaveTextContent('FOR_YOUR_SECURITY, WE_SIGNED_YOU_OUT');

    expect(
      screen.getByText('CHB_HOMEPAGE_HEADING')
    ).toBeInTheDocument();
  });

  test('renders correct heading for change-of-bank app', () => {
    (getCookie as jest.Mock).mockReturnValue('/change-of-bank');

    renderWithRouter(<Signout />);

    expect(
      screen.getByText('CHB_HOMEPAGE_HEADING')
    ).toBeInTheDocument();
  });

  test('renders correct heading for hicbc app', () => {
    (getCookie as jest.Mock).mockReturnValue('/hicbc/opt-in');

    renderWithRouter(<Signout />);

    expect(
      screen.getByText('HICBC_APP_NAME')
    ).toBeInTheDocument();
  });

  test('renders correct heading for claim child benefit app', () => {
    (getCookie as jest.Mock).mockReturnValue('/');

    renderWithRouter(<Signout />);

    expect(
      screen.getByText('CLAIM_CHILD_BENEFIT')
    ).toBeInTheDocument();
  });

  test('renders correct heading for education start app', () => {
    (getCookie as jest.Mock).mockReturnValue('/education/start');

    renderWithRouter(<Signout />);

    expect(
      screen.getByText('EDUCATION_START')
    ).toBeInTheDocument();
  });

  test('clicking sign in button navigates back', () => {
    (getCookie as jest.Mock).mockReturnValue('/hicbc/opt-in');

    renderWithRouter(<Signout />);

    fireEvent.click(screen.getByText('SIGN_IN'));

    expect(mockNavigate).toHaveBeenCalledWith(-1);
  });

  test('removes isAnsSaved from session storage when signing in', () => {
    sessionStorage.setItem('isAnsSaved', 'true');

    (getCookie as jest.Mock).mockReturnValue('/');

    renderWithRouter(<Signout />);

    fireEvent.click(screen.getByText('SIGN_IN'));

    expect(sessionStorage.getItem('isAnsSaved')).toBeNull();
  });

  test('shows saved answers message when answers were saved', () => {
    sessionStorage.setItem('isAnsSaved', 'true');

    (getCookie as jest.Mock).mockReturnValue('/');

    renderWithRouter(<Signout />);

    expect(
      screen.getByText('WE_SAVED_YOUR_ANSWERS')
    ).toBeInTheDocument();
  });

  test('does not show saved answers message when answers were not saved', () => {
    (getCookie as jest.Mock).mockReturnValue('/');

    renderWithRouter(<Signout />);

    expect(
      screen.queryByText('WE_SAVED_YOUR_ANSWERS')
    ).not.toBeInTheDocument();
  });

  test('shows feedback section for claim child benefit journey', () => {
    (getCookie as jest.Mock).mockReturnValue('/');

    renderWithRouter(<Signout />);

    expect(
      screen.getByText('BEFORE_YOU_GO')
    ).toBeInTheDocument();

    expect(
      screen.getByText('CONFIRMATION_YOUR_FEEDBACK')
    ).toBeInTheDocument();

    expect(
      screen.getByText(/TAKE_OUR_SURVEY/)
    ).toBeInTheDocument();
  });

  test('does not show feedback section for non claim child benefit journeys', () => {
    (getCookie as jest.Mock).mockReturnValue('/hicbc/opt-in');

    renderWithRouter(<Signout />);

    expect(
      screen.queryByText('BEFORE_YOU_GO')
    ).not.toBeInTheDocument();
  });

  test('survey link has correct href', () => {
    (getCookie as jest.Mock).mockReturnValue('/');

    renderWithRouter(<Signout />);

    const surveyLink = screen.getByRole('link');

    expect(surveyLink).toHaveAttribute(
      'href',
      'https://www.hmrc.gov.uk/feedback/ODXCHBTESTING'
    );

    expect(surveyLink).toHaveAttribute('target', '_blank');
    expect(surveyLink).toHaveAttribute(
      'rel',
      'noreferrer noopener'
    );
  });

});
