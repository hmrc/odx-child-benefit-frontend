import checkAuthAndRedirectIfTens from './checkAuthAndRedirectIfTens';
import { logout } from '@pega/auth/lib/sdk-auth-manager';

jest.mock('@pega/auth/lib/sdk-auth-manager', () => ({
  logout: jest.fn()
}));

describe('checkAuthAndRedirectIfTens', () => {

  const mockGetPageDataAsync = jest.fn();

  beforeEach(() => {
    // Mock PCore.getDataPageUtils().getPageDataAsync
    (window as any).PCore = {
      getDataPageUtils: jest.fn(() => ({
        getPageDataAsync: mockGetPageDataAsync
      }))
    };

  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
  });

  describe('Tens check carried out', () => {
    test('should redirect when IsNormalAuthentication is false and PostAuthAction is TENS', async () => {
      mockGetPageDataAsync.mockResolvedValue({
        IsNormalAuthentication: false,
        PostAuthAction: 'TENS'
      });

      const result = await checkAuthAndRedirectIfTens();

      expect(logout).toHaveBeenCalled();
      expect(result).toBe(true);
    });
  });

  describe('No tens check', () => {
    test('should not redirect when IsNormalAuthentication is false and PostAuthAction is not TENS', async () => {
      mockGetPageDataAsync.mockResolvedValue({
        IsNormalAuthentication: false,
        PostAuthAction: 'Other'
      });

      const result = await checkAuthAndRedirectIfTens();

      expect(logout).not.toHaveBeenCalled();
      expect(result).toBe(false);
    });

    test('should not redirect ifIsNormalAuthentication is true', async () => {
      mockGetPageDataAsync.mockResolvedValue({
        IsNormalAuthentication: true
      });

      const result = await checkAuthAndRedirectIfTens();

      expect(logout).not.toHaveBeenCalled();
      expect(result).toBe(false);
    });

    test('should not do a redirect if there is an error getting the data page', async () => {
      mockGetPageDataAsync.mockRejectedValue({
        Error: true
      });

      const result = await checkAuthAndRedirectIfTens();

      expect(logout).not.toHaveBeenCalled();
      expect(result).toBe(false);
    });
  });
});
