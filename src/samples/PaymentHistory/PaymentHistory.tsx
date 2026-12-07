import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginIfNecessary, sdkIsLoggedIn } from '@pega/auth/lib/sdk-auth-manager';
import PageLayout from '../../components/AppComponents/PageLayout';
import PaymentOptOut from '../../components/AppComponents/PaymentHistoryComponents/PaymentOptOut/PaymentOptOut';
import PaymentHistoryNoAward from '../../components/AppComponents/PaymentHistoryComponents/PaymentHistoryNoAward/PaymentHistoryNoAward';
import ServiceNotAvailableTryAgain from '../../components/AppComponents/PaymentHistoryComponents/ServiceNotAvailableTryAgain';
import { useTranslation } from 'react-i18next';
import setPageTitle, { registerServiceName } from '../../components/helpers/setPageTitleHelpers';
import { getServiceShutteredStatus, triggerLogout } from '../../components/helpers/utils';
import MainWrapper from '../../components/BaseComponents/MainWrapper';
import useHMRCExternalLinks from '../../components/helpers/hooks/HMRCExternalLinks';
import TimeoutPopup from '../../components/AppComponents/TimeoutPopup';
import { initTimeout } from '../../components/AppComponents/TimeoutPopup/timeOutUtils';
import LoadingWrapper from '../../components/AppComponents/LoadingSpinner/LoadingWrapper';
import capitalizeWords from '../../components/helpers/formatters/capitalizeWords';
import PaymentHistoryTable from '../../components/AppComponents/PaymentHistoryComponents/PaymentHistoryTable/PaymentHistoryTable';
import PaymentHistoryDatapage from '../../components/interfaces/PaymentHistoryDatapage';
import PaymentHistoryNextPayment from '../../components/AppComponents/PaymentHistoryComponents/PaymentHistoryNextPayment/PaymentHistoryNextPayment';
import ShutteredServiceWrapper from '../../components/AppComponents/ShutterService/ShutteredServiceWrapper';
import { Heading } from 'hmrc-gds-react-components';
import { callClientActionDataPage } from '../eventTrackingConfig';

declare const myLoadMashup: any;

function PaymentHistory() {
  const [entitlementData, setEntitlementData] = useState<PaymentHistoryDatapage>(null);
  const [showNoAward, setShowNoAward] = useState(false);
  const [showPaymentOptOut, setShowPaymentOptOut] = useState(false);
  const [showPaymentOptIn, setShowPaymentOptIn] = useState(false);
  const [showProblemWithService, setShowProblemWithService] = useState(false);
  const [showTimeoutModal, setShowTimeoutModal] = useState(false);
  const [pageContentReady, setPageContentReady] = useState(false);
  const { referrerURL, hmrcURL, serviceNavigationLinks } = useHMRCExternalLinks();
  const [serviceIsShuttered, setServiceIsShuttered] = useState<boolean>(null);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const landingPageHeading = t('PAYMENT_HISTORY_HEADING');

  registerServiceName('CHILD_BENEFIT');

  const onRedirectDone = () => {
    navigate('/view-payment-history');
    // appName and mainRedirect params have to be same as earlier invocation
    loginIfNecessary({ appName: 'ChB', mainRedirect: true });
  };
  useEffect(() => {
    const getShutteredService = async () => {
      const status: boolean = await getServiceShutteredStatus();
      setServiceIsShuttered(status);
    };
    if (pageContentReady) {
      getShutteredService();
    }
  }, [pageContentReady]);

  useEffect(() => {
    initTimeout(setShowTimeoutModal, false, true, false);
  }, []);

  async function fetchPaymentHistoryData() {
    const result: PaymentHistoryDatapage = (await PCore.getDataPageUtils().getPageDataAsync(
      'D_GetChBPaymentHistory',
      'root'
    )) as PaymentHistoryDatapage;

    if (result.IsAPIError) {
      setShowProblemWithService(true);
    } else if (!result.HasAward) {
      setShowNoAward(true);
      callClientActionDataPage({
        EventType: 'Navigate',
        Target: 'No payments in last 2 years'
      });
    } else if (result.IsPaymentOptedOut) {
      setShowPaymentOptOut(true);
    } else {
      setShowPaymentOptIn(true);

    }
    if (!result.IsAPIError && result.HasAward) {
      callClientActionDataPage({
        EventType: 'Navigate',
        Target: 'Child Benefit payment history'
      });
    }
    setEntitlementData(result);
    setPageContentReady(true);
    setPageTitle();
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!sdkIsLoggedIn()) {
          loginIfNecessary({ appName: 'ChB', mainRedirect: true, redirectDoneCB: onRedirectDone });
        }

        if (window.PCore) {
          await fetchPaymentHistoryData();
        }

        document.addEventListener('SdkConstellationReady', () => {
          myLoadMashup('pega-root', false);
          PCore.onPCoreReady(async () => {
            await fetchPaymentHistoryData();
          });
        });
      } catch {
        setShowProblemWithService(true);
        setPageTitle();
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    setPageTitle();
  }, [landingPageHeading]);

  const handleSignout = () => {
    triggerLogout(false);
  };

  return (
    <>
      <PageLayout
        appname={t('CHILD_BENEFIT')}
        handleSignout={handleSignout}
        serviceLink={hmrcURL ? `${hmrcURL}personal-account/child-benefit/home` : undefined}
        serviceNavigationLinks={serviceNavigationLinks}
      >
        <TimeoutPopup
          show={showTimeoutModal}
          staySignedinHandler={() => {
            setShowTimeoutModal(false);
            initTimeout(setShowTimeoutModal, false, true, false);
            // Using operator details call as 'app agnostic' session keep-alive
            PCore.getUserApi().getOperatorDetails(PCore.getEnvironmentInfo().getOperatorIdentifier());
          }}
          signoutHandler={handleSignout}
          isAuthorised
        />

        {serviceIsShuttered === null ? (
          <LoadingWrapper pageIsLoading spinnerProps={{ bottomText: t('LOADING'), size: '30px', label: t('LOADING') }}>
            {null}
          </LoadingWrapper>
        ) : (
          <ShutteredServiceWrapper serviceIsShuttered={serviceIsShuttered}>
            <LoadingWrapper pageIsLoading={!pageContentReady} spinnerProps={{ bottomText: t('LOADING'), size: '30px', label: t('LOADING') }}>
              <div id='poe-page'>
                <MainWrapper>
                  {entitlementData && !showProblemWithService && (
                    <>
                      {entitlementData.Claimant?.pyFullName && (
                        <Heading className="govuk-caption-l" headingLevel={2}>
                          <span className='govuk-visually-hidden'>{t('PAYMENT_HISTORY_SECTION_IS_FOR')}</span>
                          {capitalizeWords(entitlementData.Claimant.pyFullName)}
                        </Heading>
                      )}
                      <Heading className="govuk-heading-l" headingLevel={1}>
                        {landingPageHeading}
                      </Heading>
                      {showPaymentOptOut && <PaymentOptOut paymentListAvailable={entitlementData.PaymentList?.length > 0} />}
                      {showNoAward && <PaymentHistoryNoAward paymentAvailable={entitlementData.PaymentList?.length > 0} />}

                      {entitlementData.PaymentList?.length > 0 && <PaymentHistoryTable paymentList={entitlementData.PaymentList} />}

                      {showPaymentOptIn && <PaymentHistoryNextPayment paymentAvailable={entitlementData.PaymentList?.length > 0} />}

                      <Heading className='govuk-heading-m' headingLevel={2} >
                        {showNoAward && entitlementData.PaymentList?.length > 0 ? t('PAYMENT_HISTORY_HEADING2') : t('PAYMENT_HISTORY_HEADING3')}
                      </Heading>
                      <p className='govuk-body'>
                        {t('PAYMENT_HISTORY_YOU_CAN')}{' '}
                        <Link to={`${referrerURL}view-proof-entitlement`} className='govuk-link'
                          data-tracking-type="View proof of entitlement">
                          {showNoAward && entitlementData.PaymentList?.length > 0 ? t('PAYMENT_HISTORY_LINK1') : t('PAYMENT_HISTORY_LINK2')}
                        </Link>
                        , {t('PAYMENT_HISTORY_PRINT')}{' '}
                      </p>
                    </>
                  )}
                  {showProblemWithService && <ServiceNotAvailableTryAgain />}
                </MainWrapper>
              </div>
            </LoadingWrapper>
          </ShutteredServiceWrapper>
        )}
      </PageLayout >
    </>
  );
}

export default PaymentHistory;
