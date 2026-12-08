import { getSdkConfig } from '@pega/auth/lib/sdk-auth-manager';

const redirectToMobileApp = () => {
  getSdkConfig().then(sdkConfig => {
    const mobileAppURL = sdkConfig.mobileAppURL;
    console.log('Mobile App URL:', mobileAppURL);
    if (mobileAppURL) {
      window.location.href = mobileAppURL;
    }
  });
};

export default redirectToMobileApp;
