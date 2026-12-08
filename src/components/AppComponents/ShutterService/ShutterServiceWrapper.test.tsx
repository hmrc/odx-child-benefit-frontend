import React from 'react';
import { cleanup, render } from '@testing-library/react';
import ShutteredServiceWrapper from './ShutteredServiceWrapper';
import { mockGetSdkConfigWithBasepath } from '../../../../tests/mocks/getSdkConfigMock';
import { renderHook } from '@testing-library/react';
import { act } from 'react';
import { I18nextProvider, useTranslation } from 'react-i18next';
import { Heading } from 'hmrc-gds-react-components';

jest.mock('@pega/auth/lib/sdk-auth-manager', () => ({
  getSdkConfig: jest.fn()
}));

jest.mock('./ShutterServicePage', () => () => <div>Shutter Service Page</div>);

describe('ShutteredServiceWrapper Component', () => {
  let t;
  afterEach(cleanup);

  beforeEach(async () => {
    mockGetSdkConfigWithBasepath();
    t = renderHook(() => useTranslation());

    await act(async () => {
      t.result.current.i18n.changeLanguage('en');
    });
  });

  test('renders shuttered page when serviceIsShuttered is true', async () => {
    const { findByText } = render(
      <I18nextProvider i18n={t.result.current.i18n}>
        <ShutteredServiceWrapper serviceIsShuttered>
          <Heading className="govuk-heading-l" headingLevel={1}>Service is not shuttered</Heading>
        </ShutteredServiceWrapper>
      </I18nextProvider>
    );

    const shutteredServicePage = await findByText('Shutter Service Page');
    expect(shutteredServicePage).toBeInTheDocument();
  });

  test('renders children when serviceIsShuttered is false', async () => {
    const { findByText } = render(
      <I18nextProvider i18n={t.result.current.i18n}>
        <ShutteredServiceWrapper serviceIsShuttered={false}>
          <Heading className="govuk-heading-l" headingLevel={1}>Content</Heading>
        </ShutteredServiceWrapper>
      </I18nextProvider>
    );

    const childElement = await findByText('Content');
    expect(childElement).toBeInTheDocument();
  });
});
