import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import StartClaimUnAuth from './StartClaimUnAuth';

const mockNavigate = jest.fn();

jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key })
}));

jest.mock('hmrc-gds-react-components', () => ({
  __esModule: true,
  Link: ({ children, href }: any) => <a href={href}>{children}</a>,
  BackLink: ({ text, handleBackLink }: any) => (
    <button type='button' onClick={handleBackLink}>
      {text}
    </button>
  ),
  InsetText: ({ children }: any) => <div>{children}</div>,
  Heading: ({ children, className, headingLevel }: {
        children: React.ReactNode;
        className?: string;
        headingLevel?: number
      }) => React.createElement(`h${headingLevel || 1}`, { className }, children)

}));

jest.mock('../../components/BaseComponents/Button/Button', () => ({
  __esModule: true,
  default: ({ children, onClick, variant, id, ...props }: any) => (
    <button id={id} type='button' onClick={onClick} {...props}>
      {children ?? variant}
    </button>
  )
}));

jest.mock('../../components/BaseComponents/MainWrapper', () => ({
  __esModule: true,
  default: ({ children }: any) => <div>{children}</div>
}));
jest.mock('../../components/AppComponents/PageLayout', () => ({
  __esModule: true,
  default: ({ children, appname, handleBackClick }: any) => (
    <div>
      <header>{appname}</header>

      {handleBackClick && (
        <button type='button' onClick={e => handleBackClick(e)}>
          BACK
        </button>
      )}

      {children}
    </div>
  )
}));
jest.mock('../../components/AppComponents/LanguageToggle', () => ({
  __esModule: true,
  default: () => <div>LanguageToggle</div>
}));

jest.mock('../../components/AppComponents/AppFooter', () => ({
  __esModule: true,
  default: () => <footer>AppFooter</footer>
}));

jest.mock('../../components/helpers/setPageTitleHelpers', () => ({
  __esModule: true,
  default: jest.fn(),
  registerServiceName: jest.fn()
}));

jest.mock('../../components/helpers/constants', () => ({
  edStartJourney: 'edStartJourney',
  claimParameter: 'claimParameter'
}));

jest.mock('../EducationStart/reuseables/AppContextEducation', () => {
  const React = require('react');
  const MockContext = React.createContext({});
  MockContext.Provider = ({ children }: any) => <>{children}</>;
  return {
    __esModule: true,
    default: MockContext
  };
});

describe('StartClaimUnAuth', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the page headings, content and start button', () => {
    render(<StartClaimUnAuth />);

    expect(screen.getByText('EDUCATION_START_H1')).toBeInTheDocument();
    expect(screen.getByText('EDUCATION_START_H2')).toBeInTheDocument();
    expect(screen.getByText('EDUCATION_START_P2')).toBeInTheDocument();
    expect(screen.getByText('ELIGIBILITY_1')).toBeInTheDocument();
    expect(screen.getByText('COURCES_ELIGIBILITY_1')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'CONTINUE' })).toBeInTheDocument();
  });

  it('calls navigate with /education/start/ua when the start button is clicked', () => {
    render(<StartClaimUnAuth />);

    fireEvent.click(screen.getByRole('button', { name: 'CONTINUE' }));

    expect(mockNavigate).toHaveBeenCalledWith('/education/start/ua');
  });

  it('calls navigate(-1) when the backlink button is clicked', () => {
    render(<StartClaimUnAuth />);

    fireEvent.click(screen.getByRole('button', { name: 'BACK' }));
    expect(mockNavigate).toHaveBeenCalledWith(-1);
  });

  it('renders the external HMRC link with the expected URL', () => {
    render(<StartClaimUnAuth />);

    expect(screen.getByRole('link', { name: 'ELIGIBILITY_6 OPENS_IN_NEW_TAB' })).toHaveAttribute('href', 'https://www.gov.uk/child-benefit-16-19');
  });
});
