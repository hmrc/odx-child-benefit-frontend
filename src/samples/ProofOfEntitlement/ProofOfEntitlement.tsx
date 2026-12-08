import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginIfNecessary, sdkIsLoggedIn } from '@pega/auth/lib/sdk-auth-manager';
import PageLayout from '../../components/AppComponents/PageLayout';
import ReadOnlyDisplay from '../../components/BaseComponents/ReadOnlyDisplay/ReadOnlyDisplay';
import ServiceNotAvailableTryAgain from '../../components/AppComponents/PaymentHistoryComponents/ServiceNotAvailableTryAgain';
import { useTranslation } from 'react-i18next';
import 'dayjs/locale/cy';
import dayjs from 'dayjs';
import NoAwardPage from './NoAward';
import setPageTitle, { registerServiceName } from '../../components/helpers/setPageTitleHelpers';
import { getServiceShutteredStatus, triggerLogout, formatCurrency } from '../../components/helpers/utils';
import MainWrapper from '../../components/BaseComponents/MainWrapper';
import useHMRCExternalLinks from '../../components/helpers/hooks/HMRCExternalLinks';
import TimeoutPopup from '../../components/AppComponents/TimeoutPopup';
import { initTimeout } from '../../components/AppComponents/TimeoutPopup/timeOutUtils';
import LoadingWrapper from '../../components/AppComponents/LoadingSpinner/LoadingWrapper';
import ShutteredServiceWrapper from '../../components/AppComponents/ShutterService/ShutteredServiceWrapper';
import { SummaryList, Heading } from 'hmrc-gds-react-components';
import { callClientActionDataPage } from '../eventTrackingConfig';

declare const PCore;
declare const myLoadMashup: any;

function ProofOfEntitlement() {
  const [entitlementData, setEntitlementData] = useState(null);
  const [showNoAward, setShowNoAward] = useState(false);
  const [showProblemWithService, setShowProblemWithService] = useState(false);
  const [showTimeoutModal, setShowTimeoutModal] = useState(false);
  const [pageContentReady, setPageContentReady] = useState(false);
  const [serviceIsShuttered, setServiceIsShuttered] = useState<boolean>(null);

  const { referrerURL, hmrcURL, serviceNavigationLinks } = useHMRCExternalLinks();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const landingPageHeading = t('PROOF_ENTITLEMENT_HEADING');

  useEffect(() => {
    setPageTitle();
  }, [landingPageHeading]);

  registerServiceName('CHILD_BENEFIT');

  const onRedirectDone = () => {
    navigate('/view-proof-entitlement');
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

  const langSubscribedRef = useRef(false);

  useEffect(() => {
    const doSubscribe = () => {
      if (langSubscribedRef.current) return;
      if (typeof PCore !== 'undefined' && PCore.getPubSubUtils) {
        PCore.getPubSubUtils().subscribe(
          'languageToggleTriggered',
          ({ language }) => {
            dayjs.locale(language === 'cy' ? 'cy' : 'en');
          },
          'ProofOfEntitlement'
        );
        langSubscribedRef.current = true;
      }
    };

    doSubscribe();

    const onSdkReady = () => {
      doSubscribe();
      document.removeEventListener('SdkConstellationReady', onSdkReady);
    };

    if (!langSubscribedRef.current) {
      document.addEventListener('SdkConstellationReady', onSdkReady);
    }

    return () => {
      if (langSubscribedRef.current && typeof PCore !== 'undefined' && PCore.getPubSubUtils) {
        PCore.getPubSubUtils().unsubscribe('languageToggleTriggered', 'ProofOfEntitlement');
      }
      document.removeEventListener('SdkConstellationReady', onSdkReady);
    };
  }, []);

  async function fetchPOEData() {
    PCore.getDataPageUtils()
      .getPageDataAsync('D_GetChBEntitlement', 'root')
      .then(result => {
        // If no claimant data in response, assume no award (or api error)
        if (result.IsAPIError) {
          setShowProblemWithService(true);
        } else if (!result.HasAward) {
          if (result.CanAccess) {
            // Award can still be viewed for 5 years after end date
            setEntitlementData(result);
          } else {
            // Award ended over 5 years ago
            setShowNoAward(true);
            callClientActionDataPage({
              EventType: 'Navigate',
              Target: 'You\'re not claiming Child Benefit'
            });
          }
        } else {
          // User has active child benefit
          setEntitlementData(result);
          callClientActionDataPage({
            EventType: 'Navigate',
            Target: 'Proof of entitlement to Child Benefit'
          });
        }
        setPageContentReady(true);
        setPageTitle();
      })
      .catch(() => {
        setShowProblemWithService(true);
        setPageTitle();
      });
  }

  useEffect(() => {
    setTimeout(() => {
      if (pageContentReady) {
        setPageTitle();
      }
    }, 500);
  }, [pageContentReady]);

  useEffect(() => {
    if (!sdkIsLoggedIn()) {
      loginIfNecessary({ appName: 'ChB', mainRedirect: true, redirectDoneCB: onRedirectDone });
    }
    if (window.PCore) {
      fetchPOEData();
    }

    document.addEventListener('SdkConstellationReady', () => {
      myLoadMashup('pega-root', false);
      PCore.onPCoreReady(async () => {
        fetchPOEData();
      });

      // getPDFContent();
    });
    return () => {
      if (typeof PCore !== 'undefined' && PCore.getPubSubUtils) {
        PCore.getPubSubUtils().unsubscribe('languageToggleTriggered', 'ProofOfEntitlement');
      }
    };
  }, []);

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
              <div className='govuk-width-container' id='poe-page'>
                <MainWrapper>
                  {entitlementData && (
                    <>
                      <p className='print-only govuk-caption-xl govuk-!-margin-bottom-3'>{entitlementData.Claimant?.pyFullName}</p>
                      <Heading className="govuk-heading-l" headingLevel={1}>
                        {landingPageHeading}
                      </Heading>
                      <p className='print-hidden govuk-body'>
                        <a
                          href='#'
                          className='govuk-link'
                          onClick={e => {
                            e.preventDefault();
                            window.print();
                          }}
                        >
                          {t('PRINT_THIS_PAGE')}
                        </a>
                      </p>
                      <p className='govuk-body'>
                        {t('PROOF_ENTITLEMENT_CONFIRMATION')} {entitlementData.Claimant?.pyFullName} {t('ON')} {dayjs().format('D MMMM YYYY')}.
                      </p>
                      <p className='govuk-body'>{t('POE_CHB_PAID_AT')}</p>
                      <ul className='govuk-list govuk-list--bullet'>
                        <li>
                          {formatCurrency(entitlementData.HigherRateValue)} {t('POE_FOR_ELDEST_CHILD')}
                        </li>
                        <li>
                          {formatCurrency(entitlementData.StandardRateValue)}
                          {t('POE_FOR_ADDITIONAL_CHILD')}
                        </li>
                      </ul>
                      <Heading className="govuk-heading-m" headingLevel={2}>
                        {t('PROOF_ENTITLEMENT_DETAILS_H2')}
                      </Heading>
                      <p className='govuk-body print-hidden'>
                        {t('PROOF_ENTITLEMENT_IF_DETAILS_INCORRECT')}{' '}
                        <a
                          href='https://www.gov.uk/report-changes-child-benefit/if-your-familys-circumstances-change'
                          className='govuk-link'
                          target='_blank'
                          rel='noreferrer noopener'
                        >
                          {t('PROOF_ENTITLEMENT_IF_DETAILS_INCORRECT_CHANGE_YOUR_CIRCUSMSTANCES_LINK')} {t('OPENS_IN_NEW_TAB')}
                        </a>{' '}
                        {t('PROOF_ENTITLMENT_IF_DETAILS_INCORRECT_OR_ABOUT')}{' '}
                        <a href='https://www.gov.uk/report-changes-child-benefit' className='govuk-link' target='_blank' rel='noreferrer noopener'>
                          {t('PROOF_ENTITLEMENT_IF_DETAILS_INCORRECT_CHANGE_CHILDS_CIRCUMSTANCES_LINK')} {t('OPENS_IN_NEW_TAB')}
                        </a>
                        {t('PROOF_ENTITLMENT_IF_DETAILS_INCORRECT_WILL_UPDATE')}
                      </p>
                      <SummaryList.Root className='page-break-after'>
                        <ReadOnlyDisplay key='name' label={t('POE_LABEL_NAME')} value={entitlementData.Claimant?.pyFullName} />

                        <ReadOnlyDisplay
                          key='address'
                          label={t('POE_LABEL_ADDRESS')}
                          value={entitlementData.Claimant?.CurrentAddress?.AddressCSV}
                          name={entitlementData.Claimant?.CurrentAddress?.AddressCSV.indexOf(',') ? 'CSV' : ''}
                        />

                        <ReadOnlyDisplay
                          key='amount'
                          label={t('POE_LABEL_AMOUNT')}
                          value={`${formatCurrency(entitlementData.AwardValue)} ${t('PER_WEEK')}`}
                        />

                        <ReadOnlyDisplay
                          key='startdate'
                          label={t('POE_LABEL_START_DATE')}
                          value={`${entitlementData.IsMigrated ? `${t('ON_OR_BEFORE')} ` : ''}${dayjs(entitlementData.AwardStart).format('D MMMM YYYY')}`}
                        />

                        <ReadOnlyDisplay
                          key='enddate'
                          label={t('POE_LABEL_END_DATE')}
                          value={dayjs(entitlementData.AwardEnd).format('D MMMM YYYY')}
                        />
                      </SummaryList.Root>

                      {entitlementData.Children?.map(childData => {
                        return (
                          <React.Fragment key={childData?.pyFullName}>
                            <Heading className="govuk-heading-m" headingLevel={2}>
                              {t('CHILD_BENEFIT_DETAILS_FOR')} {childData?.pyFullName}
                            </Heading>
                            <SummaryList.Root>
                              <ReadOnlyDisplay
                                key={`${childData?.pyFullName} dob`}
                                label={t('POE_LABEL_CHILD_DOB')}
                                value={dayjs(childData.DateOfBirth).format('D MMMM YYYY') || ''}
                              />

                              <ReadOnlyDisplay
                                key={`${childData?.pyFullName} start`}
                                label={t('POE_LABEL_START_DATE')}
                                value={`${childData.IsMigrated ? `${t('ON_OR_BEFORE')} ` : ''}${dayjs(childData.EligibilityStart).format('D MMMM YYYY')}`}
                              />

                              <ReadOnlyDisplay
                                key={`${childData?.pyFullName} end`}
                                label={t('POE_LABEL_END_DATE')}
                                value={dayjs(childData.EligibilityEnd).format('D MMMM YYYY')}
                              />
                            </SummaryList.Root>
                          </React.Fragment>
                        );
                      })}
                      <Heading className="govuk-heading-m print-hidden" headingLevel={2}>
                        {t('PROOF_ENTITLEMENT_VIEW_YOUR_PAYMENTS_H2')}
                      </Heading>
                      <p className='govuk-body'>
                        <Link
                          data-tracking-type="View recent payments"
                          to={`${referrerURL}view-payment-history`}
                          className='govuk-link print-hidden'
                        >
                          {t('PROOF_ENTITLEMENT_VIEW_PAST_PAYMENTS_LINK')}
                        </Link>
                        .
                      </p>
                    </>
                  )}
                  {showNoAward && <NoAwardPage />}
                  {showProblemWithService && <ServiceNotAvailableTryAgain />}
                  <br />
                  <br />
                </MainWrapper>
              </div>
            </LoadingWrapper>
          </ShutteredServiceWrapper>
        )}
      </PageLayout>
    </>
  );
}

export default ProofOfEntitlement;
