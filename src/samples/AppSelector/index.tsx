import React, { useEffect, useState, useCallback } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import i18n from '../../components/helpers/hooks/i18n';
import ChildBenefitsClaim from '../ChildBenefitsClaim/index';
import CookiePage from '../ChildBenefitsClaim/cookiePage/index';
import HighIncomeCase from '../HighIncomeCase';
import AreYouSureToContinueWithoutSignIn from '../StaticPages/AreYouSureToContinueWithoutSignIn/AreYouSureToContinueWithoutSignIn';
import DoYouWantToSignIn from '../StaticPages/DoYouWantToSignIn/doYouWantToSignIn';
import DoYouWantToSignInEdStart from '../StaticPages/DoYouWantToSignIn/doYouWantToSignInEdStart';
import CheckOnClaim from '../StaticPages/CheckOnClaim';
import RecentlyClaimedChildBenefit from '../StaticPages/ChooseClaimService';
import EducationStart from '../EducationStart';
import setPageTitle from '../../components/helpers/setPageTitleHelpers';
import ChildBenefitHub from '../ChildBenefitHub/ChildBenefitHub';
import ProofOfEntitlement from '../ProofOfEntitlement/ProofOfEntitlement';
import PaymentHistory from '../PaymentHistory/PaymentHistory';
import ChangeOfBank from '../ChangeOfBank/ChangeOfBank';
import { UnAuthClaimWrapper, UnAuthEdStartWrapper } from '../UnAuthWrapper';
import { getSdkConfig } from '@pega/auth/lib/sdk-auth-manager';
import ChildBenefitGuidance from '../GovUkGuidance/ChildBenefitGuidance';
import Signout from '../../components/AppComponents/Signout/Signout';
import StartClaimUnAuth from '../EducationStart/StartClaimUnAuth';
import { AnalyticsConfigProvider, AnalyticsPayload } from 'hmrc-odx-features-and-functions';
import { callClientActionDataPage } from '../eventTrackingConfig';

const AppSelector = () => {
  const [mobileAppURL, setMobileAppURL] = useState<string>('/');

  const [i18nloaded, seti18nloaded] = useState(false);

  useEffect(() => {
    // Nuance injects tc-nuance-chat-container inside the React outlet.
    // When the outlet is re-rendered during navigation the chat is removed.
    // Observe DOM changes and move the container outside the outlet so the
    // chat persists across route changes.

    const moveChatbotOutsideOutlet = () => {
      let container = document.getElementById('container-outside-outlet');

      if (!container) {
        container = document.createElement('div');
        container.id = 'container-outside-outlet';
        document.body.appendChild(container);
      }

      const chatbot = document.getElementById('tc-nuance-chat-container');

      if (chatbot && chatbot.parentElement !== container) {
        container.appendChild(chatbot);
      }
    };

    moveChatbotOutsideOutlet();

    const observer = new MutationObserver(mutations => {
      const isRelevant = mutations.some(m =>
        Array.from(m.addedNodes).some(
          n =>
            n instanceof Element &&
            (n.id === 'tc-nuance-chat-container' ||
              n.querySelector('#tc-nuance-chat-container'))
        )
      );

      if (isRelevant) {
        moveChatbotOutsideOutlet();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    return () => observer.disconnect();
  }, []);


  useEffect(() => {
    if (i18n.isInitialized) {
      seti18nloaded(true);
      setPageTitle();
    } else {
      i18n.on('initialized', () => {
        seti18nloaded(true);
        setPageTitle();
      });
    }

    getSdkConfig().then(sdkConfig => {
      setMobileAppURL(sdkConfig.mobileApp.mobileAppUrl);
    }).catch(error => {
      console.error('Error fetching SDK config for mobileAppURL:', error);
    });
  }, []);

  useEffect(() => {
    const currentPath = window.location.pathname;
    const assignmentID = sessionStorage.getItem('assignmentID');
    const storedURL = sessionStorage.getItem('currentURL');

    if (assignmentID && storedURL !== currentPath) {
      sessionStorage.removeItem('assignmentID');
    }
  }, []);


  const publishAnalyticsEventToPega = useCallback(async (payload: AnalyticsPayload) => {
    await callClientActionDataPage(payload);
  }, []);

  return !i18nloaded ? null : (
    <AnalyticsConfigProvider apiCallback={publishAnalyticsEventToPega}>
      <Routes>
        <Route path='/' element={<ChildBenefitsClaim />} />
        <Route path='/ua' element={<UnAuthClaimWrapper />} />

        <Route path='/home' element={<ChildBenefitHub />} />
        <Route path='/view-proof-entitlement' element={<ProofOfEntitlement />} />
        <Route path='/view-payment-history' element={<PaymentHistory />} />
        <Route path='/change-of-bank' element={<ChangeOfBank />} />

        <Route path='/hicbc/opt-in' element={<HighIncomeCase />} />
        <Route path='/education/start' element={<EducationStart />} />
        <Route path='/cookies' element={<CookiePage />} />
        <Route
          path='/are-you-sure-to-continue-without-sign-in'
          element={<AreYouSureToContinueWithoutSignIn />}
        />
        <Route path='/sign-in-to-government-gateway' element={<DoYouWantToSignIn />} />
        <Route path='/education/start/sign-in-to-extend-your-child-benefit' element={<DoYouWantToSignInEdStart />} />
        <Route path='/check-on-claim' element={<CheckOnClaim />} />
        <Route path='/recently-claimed-child-benefit' element={<RecentlyClaimedChildBenefit />} />
        <Route path='/how-to-claim' element={<ChildBenefitGuidance />} />
        <Route path='/signout' element={<Signout />} />
        <Route path='/education/start/ua/start-page' element={<StartClaimUnAuth />} />
        <Route path='/education/start/ua' element={<UnAuthEdStartWrapper />} />

        <Route path='/mobile-app' element={<Navigate to={mobileAppURL || '/'} />} />
      </Routes>
    </AnalyticsConfigProvider>

  );
};

export default AppSelector;
