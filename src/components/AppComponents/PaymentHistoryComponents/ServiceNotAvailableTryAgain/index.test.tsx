import React from 'react';
import { render, screen } from '@testing-library/react';
import ServiceNotAvailableTryAgain from './index';
import { useTranslation } from 'react-i18next';
import {
  isEdStartUnauthPath,
  isEdStartAuthPath
} from '../../../helpers/utils';
import { chbEdStartServiceUnavailability } from '../../../helpers/constants';

jest.mock('react-i18next', () => ({
  useTranslation: jest.fn()
}));

jest.mock('../../../helpers/utils', () => ({
  isEdStartUnauthPath: jest.fn(),
  isEdStartAuthPath: jest.fn()
}));

jest.mock('../../../helpers/setPageTitleHelpers', () => jest.fn());

jest.mock('../../../BaseComponents/MainWrapper', () => ({
  __esModule: true,
  default: ({ children }: any) => <div>{children}</div>
}));

describe('ServiceNotAvailableTryAgain', () => {
  beforeEach(() => {
    (useTranslation as jest.Mock).mockReturnValue({
      t: (key: string) => key
    });

    (isEdStartUnauthPath as jest.Mock).mockReturnValue(false);
    (isEdStartAuthPath as jest.Mock).mockReturnValue(false);
  });

  test('should render the default text', () => {
    render(<ServiceNotAvailableTryAgain />);

    expect(screen.getByText('SERVICE_NOT_AVAILABLE')).toBeInTheDocument();
    expect(screen.getByText('TRY_AGAIN_LATER')).toBeInTheDocument();
    expect(
      screen.getByText('YOU_WILL_NEED_TO_START_AGAIN')
    ).toBeInTheDocument();
  });

  test('should render ED Start link when unauth path is true', () => {
    (isEdStartUnauthPath as jest.Mock).mockReturnValue(true);

    render(<ServiceNotAvailableTryAgain />);

    const link = screen.getByRole('link', {
      name: 'SERVICE_NOT_AVAILABLE_ED_START_LINK_TEXT'
    });

    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute(
      'href',
      chbEdStartServiceUnavailability
    );
    expect(link).toHaveAttribute('target', '_blank');
  });


  test('should render ED Start content when auth path is true', () => {
    (isEdStartAuthPath as jest.Mock).mockReturnValue(true);

    render(<ServiceNotAvailableTryAgain />);

    const link = screen.getByRole('link', {
      name: 'SERVICE_NOT_AVAILABLE_ED_START_LINK_TEXT'
    });

    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute(
      'href',
      chbEdStartServiceUnavailability
    );
    expect(link).toHaveAttribute('target', '_blank');
  });
});
