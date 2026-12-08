import { getSdkConfig } from '@pega/auth/lib/sdk-auth-manager';
import { isUnAuthJourney, triggerLogout } from '../../helpers/utils';
import { JOURNEYS, TIMEOUT_115_SECONDS, TIMEOUT_13_MINUTES, chbEdStartUrl } from '../../helpers/constants';
import { Dispatch, SetStateAction } from 'react';

let millisecondsOfInactivity = TIMEOUT_13_MINUTES;
let millisecondsTillSignout = TIMEOUT_115_SECONDS;
let applicationTimeout: ReturnType<typeof setTimeout>;
let countdownSignoutTimer: ReturnType<typeof setTimeout>;

export const settingTimerConfig = async (): Promise<void> => {
  const sdkConfig = await getSdkConfig();
  if (sdkConfig.timeoutConfig.secondsTilWarning) millisecondsOfInactivity = sdkConfig.timeoutConfig.secondsTilWarning * 1000;
  if (sdkConfig.timeoutConfig.secondsTilLogout) millisecondsTillSignout = sdkConfig.timeoutConfig.secondsTilLogout * 1000;
};

export function clearExistingTimers() {
  clearTimeout(applicationTimeout);
  clearTimeout(countdownSignoutTimer);
}

export const initTimeout = async (
  showTimeoutModal: Dispatch<SetStateAction<boolean>>,
  deleteData: any,
  isAuthorised: boolean,
  isConfirmationPage: boolean,
  journey?: string
) => {
  await settingTimerConfig();
  clearTimeout(applicationTimeout);
  clearTimeout(countdownSignoutTimer);

  applicationTimeout = setTimeout(() => {
    showTimeoutModal(true);
    countdownSignoutTimer = setTimeout(() => {
      if (journey === JOURNEYS.EDUCATION_START && isConfirmationPage) {
        window.location.href = chbEdStartUrl;
        return;
      }

      if (!isAuthorised && !isConfirmationPage && deleteData) {
        deleteData();
        clearExistingTimers();
      } else {
        triggerLogout(true);
      }
    }, millisecondsTillSignout);
  }, millisecondsOfInactivity);
};

export function staySignedIn(
  setShowTimeoutModal: Dispatch<SetStateAction<boolean>>,
  claimsListApi: string,
  deleteData = null,
  isAuthorised = false,
  refreshSignin = true,
  isConfirmationPage = false,
  operatorIdJourney?: string
) {
  const operatorId: { OperatorId?: string } = {};
  if (refreshSignin && !!claimsListApi) {
    if (isUnAuthJourney()) {
      operatorId.OperatorId = operatorIdJourney || 'Model_Unauth@ChB';
    }
    // TODO PCore.getDataPageUtils().getDataAsync(claimsListApi, 'root', { ...operatorId }, {}, {});
  }
  setShowTimeoutModal(false);
  initTimeout(setShowTimeoutModal, deleteData, isAuthorised, isConfirmationPage);
}
