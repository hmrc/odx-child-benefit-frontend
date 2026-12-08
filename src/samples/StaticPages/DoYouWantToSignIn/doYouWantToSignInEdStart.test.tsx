import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import DoYouWantToSignInEdStart from './doYouWantToSignInEdStart';
import { useNavigate } from 'react-router-dom';

const mockNavigate = jest.fn();

jest.mock('../../../components/AppComponents/PageLayout', () => ({
  __esModule: true,
  default: ({ children, handleBackClick }: any) => (
    <div>
      <div>PageLayout</div>
      {handleBackClick && (
        <button
          type="button"
          onClick={(e) => handleBackClick(e)}
        >
          BACK
        </button>
      )}
      {children}
    </div>
  )
}));

jest.mock('../../../components/AppComponents/AppFooter', () => () => <div>AppFooter</div>);
jest.mock('../../../components/AppComponents/LanguageToggle', () => () => <div>LanguageToggle</div>);
jest.mock('../../../components/BaseComponents/MainWrapper', () => ({ children }: { children: React.ReactNode; }) => <div>{children}</div>);
jest.mock('../../../components/BaseComponents/Button/Button', () => ({ onClick, children }: any) => (
  <button type="button" onClick={onClick}>
    {children || 'Back'}
  </button>
));
jest.mock('hmrc-gds-react-components', () => ({
  ErrorSummary: ({ heading, errorDetails }: any) => (
    <div>
      <div>{heading}</div>
      {errorDetails?.map((error: any) => (
        <div key={error.targetFieldId}>{error.message}</div>
      ))}
    </div>
  ),
  RadioButtonGroup: ({ name, options, hintText, label }: any) => (
    <fieldset>
      <legend>{label}</legend>
      {options?.map((option: any) => (
        <label key={option.value}>
          <input type="radio" name={name} value={option.value} />
          {option.label}
        </label>
      ))}
      <div data-testid="hint" dangerouslySetInnerHTML={{ __html: hintText }} />
    </fieldset>
  ),
  BackLink: ({ text, handleBackLink }: any) => (
    <button type="button" onClick={handleBackLink}>
      {text}
    </button>
  ),
  WarningText: ({ children }: { children: React.ReactNode; }) => (
    <div>{children}</div>
  ),
  Heading: ({ children, className, headingLevel }: {
    children: React.ReactNode;
    className?: string;
    headingLevel?: number
  }) => React.createElement(`h${headingLevel || 1}`, { className }, children)

}));
jest.mock('../../../components/helpers/setPageTitleHelpers', () => ({
  __esModule: true,
  default: jest.fn(),
  registerServiceName: jest.fn()
}));

jest.mock('@pega/auth/lib/sdk-auth-manager', () => ({
  __esModule: true,
  getSdkConfig: jest.fn(),
  loginIfNecessary: jest.fn(),
  sdkSetAuthHeader: jest.fn()
}));
jest.mock('react-router-dom', () => ({
  __esModule: true,
  useNavigate: jest.fn()
}));
jest.mock('react-i18next', () => ({
  __esModule: true,
  useTranslation: () => ({ t: (key: string) => key })
}));

describe('DoYouWantToSignInEdStart', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useNavigate as jest.Mock).mockReturnValue(mockNavigate);
  });

  test('renders the page and form fields', () => {
    render(<DoYouWantToSignInEdStart />);

    expect(screen.getByText('PageLayout')).toBeInTheDocument();
    expect(screen.getByText('ED_START_UA_DO_YOU_WANT_TO_SIGN_IN')).toBeInTheDocument();
    expect(screen.getByText('ED_START_UA_SIGN_IN_TO_EXTEND_CHB')).toBeInTheDocument();
    expect(screen.getByText('ED_START_UA_CONTINUE_WITHOUT_SIGNING_IN')).toBeInTheDocument();
    expect(screen.getByText('ED_START_UA_CONTINUE_WITHOUT_SIGNING_IN_DETAILS')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'CONTINUE' })).toBeInTheDocument();
  });

  test('shows an error when submitting without selecting an option', () => {
    render(<DoYouWantToSignInEdStart />);

    fireEvent.click(screen.getByRole('button', { name: 'CONTINUE' }));

    expect(screen.getByText('THERE_IS_A_PROBLEM')).toBeInTheDocument();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  test('navigates to education start when yes is selected', () => {
    render(<DoYouWantToSignInEdStart />);

    fireEvent.click(screen.getByLabelText('ED_START_UA_SIGN_IN_TO_EXTEND_CHB'));
    fireEvent.click(screen.getByRole('button', { name: 'CONTINUE' }));

    expect(mockNavigate).toHaveBeenCalledWith('/education/start');
  });

  test('navigates to continue without sign in when no is selected', () => {
    render(<DoYouWantToSignInEdStart />);

    fireEvent.click(screen.getByLabelText('ED_START_UA_CONTINUE_WITHOUT_SIGNING_IN'));
    fireEvent.click(screen.getByRole('button', { name: 'CONTINUE' }));

    expect(mockNavigate).toHaveBeenCalledWith('/education/start/ua/start-page');
  });

  test('back button navigates to the previous page', () => {
    render(<DoYouWantToSignInEdStart />);

    fireEvent.click(screen.getByRole('button', { name: 'BACK' }));

    expect(mockNavigate).toHaveBeenCalledWith(-1);
  });
});
