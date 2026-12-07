import {
  getPath,
  isChangeOfBankJourney,
  isEduStartJourney,
  isHICBCJourney,
  isUnAuthJourney,
  removeRedundantString,
  generateChildComponentNameField,
  isOnOrAfterCutOffDate,
  getResearchBannerSignupLink
} from './utils';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(isSameOrAfter);

jest.mock('@pega/auth/lib/sdk-auth-manager', () => ({
  getSdkConfig: jest.fn()
}));

const MOCK_NOW = '2025-08-04T00:00:00';

beforeEach(() => {
  (window as any).PCore = {
    getContainerUtils: jest.fn(),
    getConstants: jest.fn(),
    getStore: jest.fn(),
    getRestClient: jest.fn(),
    getStoreValue: jest.fn()
  };
});


beforeEach(() => {
  window.history.pushState({}, '', '/');
});


describe('removeRedundantString', () => {
  it('should remove redundant strings - empty string', () => {
    const testRedundantString = '';
    const result = removeRedundantString(testRedundantString);

    expect(result).toBe('');
  });

  it('should remove redundant strings - multiple emails', () => {
    const testRedundantString = 'test@email.com. test2@email.com';
    const result = removeRedundantString(testRedundantString);

    expect(result).toBe('test@email.com.test2@email');
  });

  it('should remove redundant strings - 1 character', () => {
    const testRedundantString = 't';
    const result = removeRedundantString(testRedundantString);

    expect(result).toBe('t');
  });

  it('should remove redundant strings - serparated by a comma', () => {
    const testRedundantString = 'test@email.com,  test2@email.com';
    const result = removeRedundantString(testRedundantString, ',');

    expect(result).toBe('test@email.com.test2@email.com');
  });
});

describe('getPath', () => {
  it('should return root path when location is root', () => {
    window.location.pathname = '/';

    const result = getPath();

    expect(result).toBe('/');
  });

  it('should return /change-of-bank when path includes change-of-bank segment', () => {
    window.history.pushState({}, '', '/child-benefit/make_a_claim/test/change-of-bank');

    const result = getPath();

    expect(result).toBe('/change-of-bank');
  });

  it('should return /hicbc/opt-in when path includes hicbc/opt-in segment', () => {
    window.history.pushState({}, '', '/child-benefit/make_a_claim/test/hicbc/opt-in');

    const result = getPath();

    expect(result).toBe('/hicbc/opt-in');
  });

  it('should return /education/start when path includes education/start segment', () => {
    window.history.pushState({}, '', '/child-benefit/make_a_claim/test/education/start/ua');

    const result = getPath();

    expect(result).toBe('/education/start/ua');
  });

  it('should return /view-payment-history when path includes view-payment-history segment', () => {
    window.history.pushState({}, '', '/child-benefit/make_a_claim/test/view-payment-history');

    const result = getPath();

    expect(result).toBe('/view-payment-history');
  });

  it('should return /view-proof-entitlement when path includes view-proof-entitlement segment', () => {
    window.history.pushState({}, '', '/child-benefit/make_a_claim/test/view-proof-entitlement');

    const result = getPath();

    expect(result).toBe('/view-proof-entitlement');
  });
});

describe('isHICBCJourney', () => {
  beforeEach(() => {
    (PCore.getContainerUtils as jest.Mock).mockReturnValue({
      getActiveContainerItemName: jest.fn().mockReturnValue('primaryContainer')
    });

    (PCore.getConstants as jest.Mock).mockReturnValue({
      APP: { APP: 'app' }
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return true if caseType is "HMRC-ChB-Work-HICBCPreference"', () => {
    (PCore.getStore as jest.Mock).mockReturnValue({
      getState: jest.fn().mockReturnValue({
        data: {
          primaryContainer: {
            caseInfo: {
              caseTypeID: 'HMRC-ChB-Work-HICBCPreference'
            }
          }
        }
      })
    });




    const result = isHICBCJourney();
    expect(result).toBe(true);
  });

  it('should return false if caseType is something else and location is /hicbc/optin', () => {
    (PCore.getStore as jest.Mock).mockReturnValue({
      getState: jest.fn().mockReturnValue({
        data: {
          primaryContainer: {
            caseInfo: {
              caseTypeID: 'SomeOtherType'
            }
          }
        }
      })
    });

    window.location.pathname = '/child-benefit/make_a_claim/test/hicbc/opt-in';

    const result = isHICBCJourney();
    expect(result).toBe(false);
  });

  it('should return false if caseType is something else and location is not /hicbc/optin', () => {
    (PCore.getStore as jest.Mock).mockReturnValue({
      getState: jest.fn().mockReturnValue({
        data: {
          primaryContainer: {
            caseInfo: {
              caseTypeID: 'SomeOtherType'
            }
          }
        }
      })
    });

    window.location.pathname = '/child-benefit/make_a_claim/test/change-of-bank';

    const result = isHICBCJourney();
    expect(result).toBe(false);
  });
});

describe('isChangeOfBankJourney', () => {
  beforeEach(() => {
    (PCore.getContainerUtils as jest.Mock).mockReturnValue({
      getActiveContainerItemName: jest.fn().mockReturnValue('primaryContainer')
    });

    (PCore.getConstants as jest.Mock).mockReturnValue({
      APP: { APP: 'app' }
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return true if caseType is "HMRC-ChB-Work-ChBChangeOfBank"', () => {
    (PCore.getStore as jest.Mock).mockReturnValue({
      getState: jest.fn().mockReturnValue({
        data: {
          primaryContainer: {
            caseInfo: {
              caseTypeID: 'HMRC-ChB-Work-ChBChangeOfBank'
            }
          }
        }
      })
    });

    window.location.pathname = '/child-benefit/make_a_claim/test/different';

    const result = isChangeOfBankJourney();
    expect(result).toBe(true);
  });

  it('should return false if caseType is something else and location is /change-of-bank', () => {
    (PCore.getStore as jest.Mock).mockReturnValue({
      getState: jest.fn().mockReturnValue({
        data: {
          primaryContainer: {
            caseInfo: {
              caseTypeID: 'SomeOtherType'
            }
          }
        }
      })
    });

    window.location.pathname = '/child-benefit/make_a_claim/test/change-of-bank';

    const result = isChangeOfBankJourney();
    expect(result).toBe(false);
  });

  it('should return false if caseType is something else and location is not /change-of-bank', () => {
    (PCore.getStore as jest.Mock).mockReturnValue({
      getState: jest.fn().mockReturnValue({
        data: {
          primaryContainer: {
            caseInfo: {
              caseTypeID: 'SomeOtherType'
            }
          }
        }
      })
    });

    window.location.pathname = '/child-benefit/make_a_claim/test/hicbc/opt-in';

    const result = isChangeOfBankJourney();
    expect(result).toBe(false);
  });

  describe('isEduStartJourney', () => {
    beforeEach(() => {
      (PCore.getContainerUtils as jest.Mock).mockReturnValue({
        getActiveContainerItemName: jest.fn().mockReturnValue('primaryContainer')
      });

      (PCore.getConstants as jest.Mock).mockReturnValue({
        APP: { APP: 'app' }
      });
    });

    afterEach(() => {
      jest.clearAllMocks();
    });

    it('should return true if caseType is "HMRC-ChB-Work-EducationStart"', () => {
      (PCore.getStore as jest.Mock).mockReturnValue({
        getState: jest.fn().mockReturnValue({
          data: {
            primaryContainer: {
              caseInfo: {
                caseTypeID: 'HMRC-ChB-Work-EducationStart'
              }
            }
          }
        })
      });

      window.location.pathname = '/child-benefit/make_a_claim/test/different';

      const result = isEduStartJourney();
      expect(result).toBe(true);
    });

    it('should return false if caseType is something else and location is /education/start', () => {
      (PCore.getStore as jest.Mock).mockReturnValue({
        getState: jest.fn().mockReturnValue({
          data: {
            primaryContainer: {
              caseInfo: {
                caseTypeID: 'SomeOtherType'
              }
            }
          }
        })
      });

      window.location.pathname = '/child-benefit/make_a_claim/test/education/start';

      const result = isEduStartJourney();
      expect(result).toBe(false);
    });

    it('should return false if caseType is something else and location is not /education/start', () => {
      (PCore.getStore as jest.Mock).mockReturnValue({
        getState: jest.fn().mockReturnValue({
          data: {
            primaryContainer: {
              caseInfo: {
                caseTypeID: 'SomeOtherType'
              }
            }
          }
        })
      });

      window.location.pathname = '/child-benefit/make_a_claim/test/hicbc/opt-in';

      const result = isEduStartJourney();
      expect(result).toBe(false);
    });
  });

  describe('isUnAuthJourney', () => {
    beforeEach(() => {
      (PCore.getContainerUtils as jest.Mock).mockReturnValue({
        getActiveContainerItemName: jest.fn().mockReturnValue('primaryContainer')
      });

      (PCore.getConstants as jest.Mock).mockReturnValue({
        APP: { APP: 'app' }
      });
    });

    afterEach(() => {
      jest.clearAllMocks();
    });

    it('should return true if caseType is "Unauth"', () => {
      (PCore.getStoreValue as jest.Mock).mockReturnValue('Unauth');

      window.history.pushState({}, '', '/child-benefit/make_a_claim/test/different');

      const result = isUnAuthJourney();
      expect(result).toBe(true);
    });

    it('should return false if caseType is something else and location is not /ua', () => {
      (PCore.getStoreValue as jest.Mock).mockReturnValue('SomeOther');

      window.history.pushState({}, '', '/child-benefit/make_a_claim/test/hicbc/opt-in');


      const result = isUnAuthJourney();
      expect(result).toBe(false);
    });
  });

  describe('generateChildComponentNameField', () => {
    const mockPConnObj = (statePropsValue: string | null, metadataValue: string | null) => ({
      getStateProps: jest.fn(() => (statePropsValue ? { value: statePropsValue } : {})),
      getMetadata: jest.fn(() => ({
        children: metadataValue ? [{ config: { value: metadataValue } }] : []
      }))
    });

    const context = 'Benefits';

    it('should generate a name for a non-checkbox component with context', () => {
      const PConnObj = mockPConnObj('.Claim.IsClaimantNameCorrect', null);
      const isCheckbox = false;

      const result = generateChildComponentNameField(PConnObj, context, isCheckbox);

      expect(result).toBe('Benefits-IsClaimantNameCorrect');
    });

    it('should generate a name for a checkbox component with context', () => {
      const PConnObj = mockPConnObj(null, '.Claim.OtherBenefits');
      const isCheckbox = true;

      const result = generateChildComponentNameField(PConnObj, context, isCheckbox);

      expect(result).toBe('Benefits-OtherBenefits');
    });

    it('should handle missing context for non-checkbox components gracefully', () => {
      const PConnObj = mockPConnObj('.Claim.IsClaimantNameCorrect', null);
      const isCheckbox = false;

      const result = generateChildComponentNameField(PConnObj, '', isCheckbox);

      expect(result).toBe('IsClaimantNameCorrect');
    });

    it('should handle missing context for checkbox component gracefully', () => {
      const PConnObj = mockPConnObj(null, '.Claim.OtherBenefits');
      const isCheckbox = true;

      const result = generateChildComponentNameField(PConnObj, '', isCheckbox);

      expect(result).toBe('OtherBenefits');
    });

    it('should handle missing value in getStateProps for non-checkbox components', () => {
      const PConnObj = mockPConnObj(null, null);
      const isCheckbox = false;

      const result = generateChildComponentNameField(PConnObj, context, isCheckbox);

      expect(result).toBe('Benefits-undefined');
    });

    it('should handle missing value in getMetadata for checkbox components', () => {
      const PConnObj = mockPConnObj(null, null);
      const isCheckbox = true;

      const result = generateChildComponentNameField(PConnObj, context, isCheckbox);

      expect(result).toBe('Benefits-undefined');
    });
  });

  describe('isOnOrAfterCutOffDate', () => {
    let realNow: () => number;
    beforeAll(() => {
      realNow = Date.now;
      Date.now = jest.fn(() => new Date(MOCK_NOW).getTime());
    });
    afterAll(() => {
      Date.now = realNow;
    });
    it('should return true if now is after the cutoff date', () => {
      const result = isOnOrAfterCutOffDate('2025-08-02T00:00:00');
      expect(result).toBe(true);
    });
    it('should return true if now is exactly at the cutoff date', () => {
      const result = isOnOrAfterCutOffDate('2025-08-04T00:00:00');
      expect(result).toBe(true);
    });
    it('should return false if now is before the cutoff date', () => {
      const result = isOnOrAfterCutOffDate('2025-08-05T00:00:00');
      expect(result).toBe(false);
    });
    it('should return false if cutoff date is a invalid date', () => {
      const result = isOnOrAfterCutOffDate('test invalid date');
      expect(result).toBe(false);
    });
  });

  describe('getResearchBannerSignupLink', () => {
    const source = 'BannerList_HMRC_Child_benefit_16_19';

    afterEach(() => {
      sessionStorage.clear();
    });

    it('should return the English survey link without a Welsh language override', () => {
      const result = getResearchBannerSignupLink(source, 'en-GB');

      expect(result).toBe(
        'https://survey.take-part-in-research.service.gov.uk/jfe/form/SV_74GjifgnGv6GsMC?Source=BannerList_HMRC_Child_benefit_16_19'
      );
    });

    it('should return the Welsh survey link with Q_Language=CY when the locale is Welsh', () => {
      const result = getResearchBannerSignupLink(source, 'cy-GB');

      expect(result).toBe(
        'https://survey.take-part-in-research.service.gov.uk/jfe/form/SV_74GjifgnGv6GsMC?Source=BannerList_HMRC_Child_benefit_16_19&Q_Language=CY'
      );
    });
  });
});
