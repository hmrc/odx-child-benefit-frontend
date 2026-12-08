export const TIMEOUT_115_SECONDS = 115 * 1000;
export const TIMEOUT_13_MINUTES = 13 * 60 * 1000;

export const appNameMapping = {
  '/change-of-bank': 'CHB_HOMEPAGE_HEADING', // cob
  '/hicbc/opt-in': 'HICBC_APP_NAME', // hicbic
  '/': 'CLAIM_CHILD_BENEFIT', // chb claim
  '/education/start': 'EDUCATION_START', // education start
  '/view-proof-entitlement': 'CHB_HOMEPAGE_HEADING', // proof of entitlement
  '/view-payment-history': 'CHB_HOMEPAGE_HEADING' // payment history
};

export const mdtpSessionID =
  'ENCRYPTED-00uhYcWdM2YyM+GiswHxrC47pqcubvh79zkPLTcNkcuiglUIC/u+J6RQKL2AS4b/zuTO/5Dwm0dThC6MA+B+8Cx16WXZLpD/YmMA7UIBSNx7gM5cjKFtztMsvS9fCuHk5YnTHtb27Iw8YdayKoJ3XLlOTWp8RegDuUZZJewSMMZX04hSKZBB/sqdNe57vqxnunPZymYcuD5Ax4y2pOd1qXQRStH+';

export const nonceID = 'JSnsbJ2l5E5OtOfgd6C7sA==';

export const chbEdStartUrl = 'https://www.gov.uk/child-benefit-16-19';

export const chbUrl = 'https://www.gov.uk/child-benefit';

export const chbEdStartServiceUnavailability = 'https://www.gov.uk/government/publications/child-benefit-service-availability-and-issues/child-benefit-service-availability-and-issues';

export const JOURNEYS = {
  EDUCATION_START: 'educationStart',
};

export const edStartJourney = 'EDUCATION_START';
export const claimParameter = 'claim-child-benefit';
export const claimChBParameter = 'ChB';

export interface ServerConfig {
  nuanceEnabled: boolean;
  nuanceWebchat: string;
  nuanceJavascript: string;
  nuanceStylesheet: string;
}
export interface SdkConfig {
  serverConfig: ServerConfig;
}

export interface Inq {
  reinit: (pageMarkerId?: string) => void;
}

export interface CustomWindow extends Window {
  Inq: Inq;
}
