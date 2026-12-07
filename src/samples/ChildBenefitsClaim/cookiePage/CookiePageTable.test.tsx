import React from 'react';
import { render, screen } from '@testing-library/react';
import CookiePageTable from './CookiePageTable';


const mockT = jest.fn((key: string) => key);

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: mockT
  })
}));


const mockTable = jest.fn((props) => <div data-testid="table-component" />);

jest.mock('hmrc-gds-react-components', () => ({
  Table: (props: any) => {
    mockTable(props);
    return <div data-testid="table-component" />;
  }
}));

describe('CookiePageTable', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the Table component', () => {
    render(<CookiePageTable />);

    expect(mockTable).toHaveBeenCalledTimes(1);
  });

  it('passes correct caption and caption class to Table', () => {
    render(<CookiePageTable />);

    const props = mockTable.mock.calls[0][0];

    expect(props.caption).toBe('ESSENTIAL_COOKIES_CAPTION');
    expect(props.captionClasses).toBe('govuk-table__caption--s');
  });

  it('passes correct column headers to Table', () => {
    render(<CookiePageTable />);

    const props = mockTable.mock.calls[0][0];

    expect(props.columns).toEqual([
      { headText: 'COOKIE_NAME' },
      { headText: 'COOKIE_PURPOSE' },
      { headText: 'COOKIE_EXPIRES' }
    ]);
  });

  it('contains expected cookie rows', () => {
    render(<CookiePageTable />);

    const props = mockTable.mock.calls[0][0];

    expect(props.rows).toContainEqual([
      { content: 'ApplicationPath' },
      { content: 'COOKIE_SIGNOUT' },
      { content: 'ONE_HOUR' }
    ]);

    expect(props.rows).toContainEqual([
      { content: 'optimizelyEndUserId' },
      { content: 'COOKIE_OPTIMIZELY_DESCRIPTION' },
      { content: '180_DAYS' }
    ]);
  });
});
