import { getSdkConfig, logout } from '@pega/auth/lib/sdk-auth-manager';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import { setCookie } from '../../components/helpers/cookie';
import { Errors } from './HMRCAppContext';
import { clearChatBotSession } from 'hmrc-odx-features-and-functions';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(isSameOrAfter);

export const scrollToTop = () => {
  const position = document.getElementById('#main-content')?.offsetTop || 0;
  document.body.scrollTop = position;
  document.documentElement.scrollTop = position;
};
export const GBdate = date => {
  const d = String(date).split('-');
  return d.length > 1 ? `${d[2]}/${d[1]}/${d[0]}` : date;
};
export const formatCurrency = amount => {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(amount);
};
export const checkErrorMsgs = (errorMsgs: Errors[] = [], fieldIdentity = '', fieldElement = '') => {
  return errorMsgs.find(element => {
    const fieldId: string = element.message?.fieldId ?? '';
    return fieldId === fieldIdentity || fieldId === fieldElement;
  });
};
export const shouldRemoveFormTagForReadOnly = (pageName: string) => {
  const arrContainerNamesFormNotRequired = ['Your date of birth'];
  return arrContainerNamesFormNotRequired.includes(pageName);
};
export const isUnAuthJourney = () => {
  if (window.PCore !== undefined) {
    const containername = PCore.getContainerUtils().getActiveContainerItemName(
      `${PCore.getConstants().APP.APP}/primary`
    );
    const context = PCore.getContainerUtils().getActiveContainerItemName(
      `${containername}/workarea`
    );
    const caseType = PCore.getStoreValue('.CaseType', 'caseInfo.content', context);
    return caseType === 'Unauth' || window.location.pathname.includes('/ua');
  }
};

export const isEdStartUnauthCase = () => {
  if (!window.PCore) return false;
  const containerName = PCore.getContainerUtils().getActiveContainerItemName(
    `${PCore.getConstants().APP.APP}/primary`
  );
  const caseTypeID = PCore.getStoreValue(
    'caseInfo.caseTypeID',
    null,
    containerName
  );
  return caseTypeID?.toLowerCase().includes('educationstart');
};

export const isAuthJourney = () => {
  const containername = PCore.getContainerUtils().getActiveContainerItemName(
    `${PCore.getConstants().APP.APP}/primary`
  );
  const context = PCore.getContainerUtils().getActiveContainerItemName(`${containername}/workarea`);
  const caseType = PCore.getStoreValue('.CaseType', 'caseInfo.content', context);
  return caseType === 'Auth';
};
export const isCHBJourney = () => {
  const isAuth = isAuthJourney();
  const isUnAuth = isUnAuthJourney();
  return isAuth || isUnAuth;
};
export const isEduStartJourney = () => {
  if (window.PCore !== undefined) {
    const caseTypeName = 'HMRC-ChB-Work-EducationStart';
    const containername = PCore.getContainerUtils().getActiveContainerItemName(
      `${PCore.getConstants().APP.APP}/primary`
    );
    const caseType = PCore.getStore().getState().data[containername]?.caseInfo.caseTypeID;
    return caseType === caseTypeName || window.location.pathname.includes('/education/start');
  }
};

// Reusable helper: returns true when current path is the unauthenticated Education Start
export const isEdStartUnauthPath = (): boolean => getPath() === '/education/start/ua';

// Reusable helper: returns true when current path is the authenticated Education Start
export const isEdStartAuthPath = (): boolean => getPath() === '/education/start';

// @ts-ignore
export const isChangeOfBankJourney = (): boolean => {
  if (window.PCore !== undefined) {
    // In the PEGA journey
    const caseTypeName = 'HMRC-ChB-Work-ChBChangeOfBank';
    const containername = PCore.getContainerUtils().getActiveContainerItemName(
      `${PCore.getConstants().APP.APP}/primary`
    );
    const caseType = PCore.getStore().getState().data[containername]?.caseInfo.caseTypeID;
    return caseType === caseTypeName || window.location.pathname.includes('/change-of-bank');
  }
};
export const isHICBCJourney = () => {
  const containername = PCore.getContainerUtils().getActiveContainerItemName(
    `${PCore.getConstants().APP.APP}/primary`
  );
  const caseType = PCore.getStore().getState().data[containername]?.caseInfo.caseTypeID;
  return (
    caseType === 'HMRC-ChB-Work-HICBCPreference' ||
    window.location.pathname.includes('/hicbc/opt-in')
  );
};

export const isPaymentHistoryJourney = () => {
  const containername = PCore.getContainerUtils().getActiveContainerItemName(
    `${PCore.getConstants().APP.APP}/primary`
  );
  const caseType = PCore.getStore().getState().data[containername]?.caseInfo.caseTypeID;
  return (
    caseType === 'HMRC-ChB-Work-PaymentHistory' ||
    window.location.pathname.includes('/view-payment-history')
  );
};

export const isProofOfEntitlementJourney = () => {
  const containername = PCore.getContainerUtils().getActiveContainerItemName(
    `${PCore.getConstants().APP.APP}/primary`
  );
  const caseType = PCore.getStore().getState().data[containername]?.caseInfo.caseTypeID;
  return (
    caseType === 'HMRC-ChB-Work-ProofOfEntitlement' ||
    window.location.pathname.includes('/view-proof-entitlement')
  );
};

export const getServiceShutteredStatus = async (): Promise<boolean> => {
  interface ShutterResponse {
    data: {
      Shuttered: boolean;
    };
  }

  try {
    const sdkConfig = await getSdkConfig();

    const urlConfig = new URL(
      `${sdkConfig.serverConfig.infinityRestServerUrl}/app/${sdkConfig.serverConfig.appAlias}/api/application/v2/data_views/D_ShutterLookup`
    ).href;

    let featureID: string;
    if (isEdStartUnauthPath()) {
      featureID = 'UnauthEdStart';
    } else if (isUnAuthJourney()) {
      featureID = 'UnauthChB';
    } else if (isEduStartJourney()) {
      featureID = 'EdStart';
    } else if (isChangeOfBankJourney()) {
      featureID = 'ChbCoB';
    } else if (isHICBCJourney()) {
      featureID = 'ChBHICBC';
    } else if (isPaymentHistoryJourney()) {
      featureID = 'ChBPH';
    } else if (isProofOfEntitlementJourney()) {
      featureID = 'ChBPOE';
    } else {
      featureID = 'ChB';
    }
    const featureType = 'Service';
    const parameters = new URLSearchParams(
      `{FeatureID: ${featureID}, FeatureType: ${featureType}}`
    );
    const url = `${urlConfig}?dataViewParameters=${parameters}`;
    const { invokeCustomRestApi } = PCore.getRestClient();

    const rawResponse = await invokeCustomRestApi(
      url,
      {
        method: 'GET',
        headers: {},
        withoutDefaultHeaders: false
      },
      ''
    );

    const response = rawResponse as ShutterResponse;
    const isShuttered = response?.data?.Shuttered ?? false;
    return isShuttered;

  } catch (error) {
    console.error('Error checking shutter status:', error);
    return false;
  }
};

export const isSingleEntity = (propReference: string, getPConnect) => {
  const containerName = getPConnect().getContainerName();
  const context = PCore.getContainerUtils().getActiveContainerItemContext(
    `${PCore.getConstants().APP.APP}/${containerName}`
  );
  const count = PCore.getStoreValue(
    propReference.split('[')[0],
    'caseInfo.content',
    context
  )?.length;
  if (typeof count !== 'undefined' && count === 1) return true;
};
// This method will remove redundant string separated by seperatorexport
export const removeRedundantString = (redundantString: string, separator: string = '.') => {
  const list: string[] = redundantString.split(separator);
  const newList: string[] = [];
  let uniqueString = '';
  const emailPattern = new RegExp(/\S+@\S+\.\S+/);
  const checkEmail = emailPattern.test(redundantString);
  if (list.length > 0) {
    list.forEach((item: string) => {
      if (!newList.includes(item.trim())) {
        newList.push(item);
      }
    });
    if (newList.length > 0) {
      const separatorStr = checkEmail ? '.' : '. ';
      uniqueString = newList.map(element => element.trim()).join(separatorStr);
    }
  }
  return uniqueString.trim();
};
export const checkStatus = () => {
  const containername = PCore.getContainerUtils().getActiveContainerItemName(
    `${PCore.getConstants().APP.APP}/primary`
  );
  const status = PCore.getStoreValue('.pyStatusWork', 'caseInfo.content', containername);
  return status;
};

export const clearSessionStorageExcept = (excludedKeys: string[]) => {
  for (let item = 0; item < sessionStorage.length; item += 1) {
    const key: string | null = sessionStorage.key(item);
    if (typeof key === 'string' && !excludedKeys.includes(key)) {
      sessionStorage.removeItem(key);
    }
  }
};

const JourneyName = {
  '/change-of-bank': 'COB', // cob
  '/hicbc/opt-in': 'HICBC', // hicbic
  '/education/start': 'Educationstart', // education start
  '/education/start/ua': 'EducationstartUnAuth', // education start unauth
  '/view-proof-entitlement': 'POE', // proof of entitlement
  '/view-payment-history': 'Paymenthistory', // payment history
  '/': 'Claim' // chb claim
};

export const getPath = () => {
  const parts = window.location.pathname.split('/').filter(Boolean);
  const maxSegmentLength = Math.min(parts.length, 3); // max known path depth is 3 segments
  for (let segmentLength = maxSegmentLength; segmentLength > 0; segmentLength -= 1) {
    const segment = `/${parts.slice(parts.length - segmentLength).join('/')}`;
    if (Object.hasOwn(JourneyName, segment)) {
      return segment;
    }
  }
  return '/';
};

export const triggerLogout = (isFromTimeoutModal?: boolean) => {
  // try to get url values
  let authType = 'gg';
  getSdkConfig().then(sdkConfig => {
    const sdkConfigAuth = sdkConfig.authConfig;
    authType = sdkConfigAuth.authService;
  });
  const authServiceList = {
    gg: 'GovGateway',
    'gg-dev': 'GovGateway-Dev'
  };
  const authService = authServiceList[authType];
  // If the container / case is opened then close the container on signout to prevent locking.
  const activeCase = PCore.getContainerUtils().getActiveContainerItemContext('app/primary');
  if (activeCase) {
    PCore.getContainerUtils().closeContainerItem(activeCase, { skipDirtyCheck: true });
  }
  type responseType = { URLResourcePath2: string; };

  const path = getPath();

  const feedbackJourney = path && JourneyName[path] ? JourneyName[path] : 'Claim';
  const action = isFromTimeoutModal ? 'logout' : 'feedback';
  const oneHour = 1 / 24;

  type payloadType = {
    Application: 'ChB';
    Action: 'logout' | 'feedback';
    Regime?: 'string';
  };

  const payload: payloadType = {
    Action: action,
    Application: 'ChB'
  };

  if (action === 'feedback') {
    payload.Regime = feedbackJourney;
  }

  PCore.getDataPageUtils()
    .getPageDataAsync('D_AuthServiceLogout', 'root', {
      AuthService: authService,
      ...payload
    })
    .then((response: unknown) => {
      const logoutUrl = (response as responseType).URLResourcePath2;
      logout().then(() => {
        if (logoutUrl) {
          // Clear previous sessioStorage values
          clearSessionStorageExcept(['isAnsSaved']);
          clearChatBotSession();
          setCookie('ApplicationPath', path, oneHour);
          window.location.href = logoutUrl;
        }
      });
    });
};
export const getWorkareaContainerName = () => {
  const primaryContainer = PCore.getContainerUtils().getActiveContainerItemContext(
    `${PCore.getConstants().APP.APP}/primary`
  );
  const containerName = PCore.getContainerUtils().getActiveContainerItemName(
    `${primaryContainer}/workarea`
  );
  return containerName;
};
export const isMultipleDateInput = () => {
  const containerName = getWorkareaContainerName();
  const formEditablefields = PCore.getFormUtils().getEditableFields(containerName);
  if (formEditablefields?.length > 1) {
    return formEditablefields.filter(field => field.type.toLowerCase() === 'date').length > 1;
  }
  return false;
};
export const getClaimsCaseId = () => {
  const context = PCore.getContainerUtils().getActiveContainerItemName(
    `${PCore.getConstants().APP.APP}/primary`
  );
  const caseId = PCore.getStoreValue('.ID', 'caseInfo', context) || '';
  return caseId;
};

export const generateChildComponentNameField = (
  PConnObj: any,
  context: string,
  isCheckbox: boolean
) => {
  const formattedContext = context ? context?.split('.').pop() : '';
  let formattedPropertyName = '';

  if (!isCheckbox) {
    formattedPropertyName =
      PConnObj.getStateProps().value && PConnObj.getStateProps().value.split('.').pop();
  } else {
    formattedPropertyName =
      PConnObj?.getMetadata()?.children[0]?.config.value &&
      PConnObj?.getMetadata()?.children[0]?.config.value.split('.').pop();
  }

  return context ? `${formattedContext}-${formattedPropertyName}` : `${formattedPropertyName}`;
};

export const isOnOrAfterCutOffDate = (cutoff: string) => {
  if (!dayjs(cutoff, 'YYYY-MM-DDTHH:mm:ss', true).isValid()) {
    return false;
  }
  const londonNow = dayjs.tz(Date.now(), 'Europe/London');
  const cutoffDateTime = dayjs.tz(cutoff, 'Europe/London');
  return londonNow.isSameOrAfter(cutoffDateTime);
};

export const getResearchBannerSignupLink = (source: string, language: string = 'en'): string => {
  const currentLang = language?.slice(0, 2).toUpperCase() || 'EN';
  const researchBannerBaseUrl = `https://survey.take-part-in-research.service.gov.uk/jfe/form/SV_74GjifgnGv6GsMC?Source=${encodeURIComponent(source)}`;
  return currentLang === 'EN' ? researchBannerBaseUrl : `${researchBannerBaseUrl}&Q_Language=CY`;
};

export const nuanceConfig = configs => {
  return {
    serverConfig: {
      nuanceEnabled: configs?.serverConfig?.nuanceEnabled,
      nuanceWebchat: configs?.serverConfig?.nuanceWebchat,
      nuanceJavascript: configs?.serverConfig?.nuanceJavascript,
      nuanceStylesheet: configs?.serverConfig?.nuanceStylesheet
    }
  };
};

export const waitForInq = (PageMarker: string, interval = 600) => {
  const check = () => {
    const hasInq = typeof (window as any).Inq !== 'undefined';
    const hasFrame = typeof (window as any).inqFrame !== 'undefined';
    const hasV3Lander = typeof (window as any).inqFrame?.v3Lander !== "undefined"
      && typeof (window as any).inqFrame?.v3Lander?.inqSiteDataFun === "function";
    const hasLDM = !!(window as any).inqFrame?.Inq?.LDM?.initialized;

    if (hasInq && hasFrame && hasV3Lander && hasLDM) {
      try {
        (window as any).Inq.reinit(PageMarker);
        return;
      } catch (e) {
        console.error('Error reinitializing Inq:', e);
      }
    }
    setTimeout(check, interval);
  };
  check();
};

export const getCurrentLanguage = () =>
  sessionStorage.getItem('rsdk_locale')?.slice(0, 2).toLowerCase() || 'en';


const JourneyNameCIP = {
  '/change-of-bank': 'change of bank', // cob
  '/hicbc/opt-in': 'Child Benefit - HICBC', // hicbic
  '/education/start': 'Extend your Child Benefit', // education start
  '/education/start/ua': 'Extend your Child Benefit', // education start unauth
  '/view-proof-entitlement': 'Proof of entitlement to Child Benefit', // proof of entitlement
  '/view-payment-history': 'Child Benefit payment history', // payment history
  '/': 'Claim Child Benefit' // chb claim
};

export const getCurrentJourney = () => {
  const path = getPath();
  return JourneyNameCIP[path] || 'Claim Child Benefit';
};
