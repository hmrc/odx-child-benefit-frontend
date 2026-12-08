import React from 'react';
import ViewDecisionNotice from './ViewDecisionNotice';
import { render, screen, fireEvent } from '@testing-library/react';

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

// Mock hmrc-gds-react-components to avoid importing ESM code from node_modules in Jest
jest.mock('hmrc-gds-react-components', () => ({
  __esModule: true,
  InsetText: ({ children }: any) => <div>{children}</div>,
  Link: ({ children, href }: any) => <a href={href}>{children}</a>,
  BackLink: ({ text, handleBackLink }: any) => (
    <button type="button" onClick={handleBackLink}>
      {text}
    </button>
  ),
   Heading: ({ children, className, headingLevel }: {
      children: React.ReactNode;
      className?: string;
      headingLevel?: number
    }) => React.createElement(`h${headingLevel || 1}`, { className }, children)

}));
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (k: string) => k })
}));

jest.mock('../../components/helpers/hooks/useDateTimeFormatter', () => ({
  __esModule: true,
  default: () => ({
    formatDate: () => 'FORMATTED_DATE'
  })
}));

jest.mock('../../components/BaseComponents/MainWrapper', () => ({
  __esModule: true,
  default: ({ children }: any) => <div>{children}</div>
}));

describe('ViewDecisionNotice', () => {
  beforeEach(() => {
    jest.restoreAllMocks();
  });

  describe('Given a decision notice with child name and extension date', () => {
    const details = { showPage: true, childName: 'John Doe', extensionDate: '2020-01-01' };
    const setShowDecisionNotice = jest.fn();

    beforeEach(() => {
      render(
        <ViewDecisionNotice
          setShowDecisionNotice={setShowDecisionNotice}
          decisionNoticeDetails={details}
        />
      );
    });

    it('Then it should display heading, child name and formatted date', () => {
      expect(screen.getByText('CHILD_BENEFIT_DECISION_NOTICE')).toBeInTheDocument();
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('FORMATTED_DATE')).toBeInTheDocument();
    });

    it('When the back control is clicked Then it should call setShowDecisionNotice to close the page', () => {
      const back = screen.getByText('BACK');
      fireEvent.click(back);

      expect(setShowDecisionNotice).toHaveBeenCalledWith({
        showPage: false,
        extensionDate: null,
        childName: ''
      });
    });

    it('When the print button is clicked Then window.print is invoked', () => {
      const printSpy = jest.spyOn(window, 'print').mockImplementation(() => { });
      const printButton = screen.getByRole('button', { name: 'PRINT_THIS_PAGE' });
      fireEvent.click(printButton);
      expect(printSpy).toHaveBeenCalled();
      printSpy.mockRestore();
    });
  });
});
