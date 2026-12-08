import { settingTimerConfig, clearExistingTimers, initTimeout, staySignedIn } from './timeOutUtils';

jest.mock('@pega/auth/lib/sdk-auth-manager', () => ({
  getSdkConfig: jest.fn().mockResolvedValue({
    timeoutConfig: {
      secondsTilWarning: 780,
      secondsTilLogout: 115
    }
  })
}));

jest.mock('../../helpers/utils', () => ({
  isUnAuthJourney: jest.fn(),
  triggerLogout: jest.fn()
}));

describe('timeOutUtils', () => {
  let showTimeoutModal: jest.Mock;
  let deleteData: jest.Mock;

  beforeEach(() => {
    showTimeoutModal = jest.fn();
    deleteData = jest.fn();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.clearAllMocks();
  });

  describe('settingTimerConfig', () => {
    it('should set timer values from sdk config', async () => {
      await settingTimerConfig();
      // Verifies getSdkConfig was called
      const { getSdkConfig } = require('@pega/auth/lib/sdk-auth-manager');
      expect(getSdkConfig).toHaveBeenCalled();
    });
  });

  describe('clearExistingTimers', () => {
    it('should clear existing timers without errors', () => {
      expect(() => clearExistingTimers()).not.toThrow();
    });
  });

  describe('initTimeout', () => {
    it('should show timeout modal after inactivity period', async () => {
      await initTimeout(showTimeoutModal, deleteData, false, false);
      jest.runAllTimers();
      expect(showTimeoutModal).toHaveBeenCalledWith(true);
    });

    it('should call deleteData for unauthorised non-confirmation page', async () => {
      await initTimeout(showTimeoutModal, deleteData, false, false);
      jest.runAllTimers();
      expect(deleteData).toHaveBeenCalled();
    });
  });

  describe('staySignedIn', () => {
    it('should hide timeout modal', () => {
      staySignedIn(showTimeoutModal, '', null, false, false, false);
      expect(showTimeoutModal).toHaveBeenCalledWith(false);
    });
  });
});
