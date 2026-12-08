import React from 'react';
import UserPortal from '../ChildBenefitsClaim/UserPortal';
import { waitFor, render, screen } from '@testing-library/react';
import { act } from 'react';
import { configure } from '@testing-library/react';
import { mockGetSdkConfigWithBasepath } from '../../../tests/mocks/getSdkConfigMock';
import 'jest-fetch-mock';

configure({ testIdAttribute: 'data-test-id' });

jest.mock('../../components/helpers/hooks/useServiceShuttered', () => ({
  __esModule: true,
  default: () => false
}));


jest.mock('@pega/auth/lib/sdk-auth-manager', () => ({
  getSdkConfig: jest.fn()
}));

// Mock global PCore object
(global as any).PCore = {
  getDataPageUtils: jest.fn(() => ({
    getPageDataAsync: jest.fn().mockResolvedValue({})
  })),
  getConstants: jest.fn(() => ({
    APP: {
      APP: 'ChB'
    }
  }))
};

describe('UserPortal Component', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    mockGetSdkConfigWithBasepath(); // Common mock
    // Reset PCore mock
    (global as any).PCore.getDataPageUtils = jest.fn(() => ({
      getPageDataAsync: jest.fn().mockResolvedValue({})
    }));
    (global as any).PCore.getConstants = jest.fn(() => ({
      APP: {
        APP: 'ChB'
      }
    }));
  });

  test('Begin new claim button should not render, if user has existing submitted claims', async () => {
    await act(async () => {
      render(<UserPortal beginClaim showPortalBanner beginNewClaimButtonForSubmittedClaims />);
    });
    await waitFor(() => {
      expect(screen.queryByText('Begin new claim')).not.toBeInTheDocument();
    });
  });


  test('Begin new claim button should render, if user has no existing submitted claims', async () => {
    render(<UserPortal beginClaim showPortalBanner />);

    expect(
      await screen.findByText('Begin new claim')
    ).toBeInTheDocument();
  });


  test('UserPortal text message should not render, if user has existing claims', async () => {
    await act(async () => {
      render(<UserPortal beginClaim showPortalBanner beginNewClaimButtonForSubmittedClaims />);
    });
    await waitFor(() => {
      expect(
        screen.queryByText(
          'Use this service to make a new claim or add a child to an existing Child Benefit claim.'
        )
      ).not.toBeInTheDocument();
    });
  });

  test('Begin new claim button should not render, if user has existing in progress claims', async () => {
    await act(async () => {
      render(<UserPortal beginClaim showPortalBanner beginNewClaimButtonForInProgressClaims />);
    });
    await waitFor(() => {
      expect(screen.queryByText('Begin new claim')).not.toBeInTheDocument();
    });
  });

  test('UserPortal text message should render, if user has existing subitted claims', async () => {
    await act(async () => {
      render(<UserPortal beginClaim showPortalBanner beginNewClaimButtonForSubmittedClaims />);
    });
    await waitFor(() => {
      expect(
        screen.getByText('We saved your progress and will store your information for 28 days.')
      ).toBeInTheDocument();
    });
  });
});
