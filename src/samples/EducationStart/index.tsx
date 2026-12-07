import React, { FunctionComponent, useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import Landing from './Landing';
import setPageTitle, { registerServiceName } from '../../components/helpers/setPageTitleHelpers';
import { getSdkConfig, loginIfNecessary } from '@pega/auth/lib/sdk-auth-manager';
import AppContextEducation from './reuseables/AppContextEducation'; // TODO: Once this code exposed to common folder, we will refer AppContext from reuseable components
import { checkStatus, triggerLogout, getServiceShutteredStatus, getResearchBannerSignupLink } from '../../components/helpers/utils';
import useHMRCExternalLinks from '../../components/helpers/hooks/HMRCExternalLinks';
import TimeoutPopup from '../../components/AppComponents/TimeoutPopup';
import ShutterServicePage from '../../components/AppComponents/ShutterService/ShutterServicePage';
import SummaryPage from '../../components/AppComponents/SummaryPage';
import { initTimeout, settingTimerConfig, staySignedIn } from '../../components/AppComponents/TimeoutPopup/timeOutUtils';
import { useStartMashup } from './reuseables/PegaSetup';
import { useNavigate } from 'react-router-dom';
import PageLayout from '../../components/AppComponents/PageLayout';
import LoadingWrapper from '../../components/AppComponents/LoadingSpinner/LoadingWrapper';
import ServiceNotAvailableTryAgain from '../../components/AppComponents/PaymentHistoryComponents/ServiceNotAvailableTryAgain';

const EducationStartCase: FunctionComponent<any> = () => {
  const { t, i18n } = useTranslation();

  const educationStartParam = 'claim-child-benefit';
  // Adding hardcoded value as key to sort translation issue.
  const serviceNameAndHeader = 'EDUCATION_START';
  const claimsListApi = 'D_ClaimantWorkAssignmentEdStartCases';

  const summaryPageRef = useRef<HTMLDivElement>(null);

  const [showLandingPage, setShowLandingPage] = useState<boolean>(true);
  const [showPortalPageDefault, setShowPortalPageDefault] = useState<boolean>(false);
  const [startClaimClicked, setStartClaimClicked] = useState(false);
  const [currentDisplay, setCurrentDisplay] = useState<
    'pegapage' | 'resolutionpage' | 'servicenotavailable' | 'shutterpage' | 'loading' | 'landingpage'
  >('pegapage');
  const [summaryPageContent, setSummaryPageContent] = useState<any>({
    content: null,
    title: null,
    banner: null
  });
  const [showTimeoutModal, setShowTimeoutModal] = useState(false);
  const [showPortalBanner, setShowPortalBanner] = useState(false);
  const [showforceStartClaim, setForceShowStartClaim] = useState(false);
  const [pConnect, setPconnect] = useState(null);
  const [pageContentReady, setPageContentReady] = useState(false);
  const [bShowResolutionScreen, setShowResolutionScreen] = useState(false);

  useHMRCExternalLinks();
  const navigate = useNavigate();

  registerServiceName('EDUCATION_START');

  useEffect(() => {
    initTimeout(setShowTimeoutModal, false, true, false);
  }, []);

  function doRedirectDone() {
    navigate('/education/start');
    // appName and mainRedirect params have to be same as earlier invocation
    loginIfNecessary({ appName: 'ChB', mainRedirect: true });
  }

  const {
    showPega,
    setShowPega,
    showResolutionPage,
    setShutterServicePage,
    caseId,
    shutterServicePage,
    serviceNotAvailable,
    assignmentPConnect,
    assignmentCancelled,
    setAssignmentCancelled,
    containerClosed,
    renderRootComponent,
    rootProps,
    pCoreReady
  } = useStartMashup(doRedirectDone, {
    appBacklinkProps: {},
    serviceParam: educationStartParam,
    serviceName: serviceNameAndHeader,
    appNameHeader: serviceNameAndHeader
  });

  useEffect(() => {
    if (assignmentPConnect) {
      setPconnect(assignmentPConnect);
    }
  }, [assignmentPConnect]);

  function handleSignout() {
    triggerLogout(false);
  }

  const handleStartCliam = () => {
    setShowPega(true);
    setShowLandingPage(false);
    setStartClaimClicked(true);

    sessionStorage.setItem('isAnsSaved', 'true');
    sessionStorage.setItem('isComingFromPortal', 'true');
    sessionStorage.setItem('isEditMode', 'true');
    sessionStorage.removeItem('stepIDCYA');
    sessionStorage.setItem('isComingFromEduStartPages', 'true');
  };

  /* ***
   * Application specific PCore subscriptions
   *
   * TODO Can this be made into a tidy helper? including its own clean up? A custom hook perhaps
   */

  // TODO - This function will be removed with US-13518 implementation.
  function removeHmrcLink() {
    if (checkStatus() === 'Open-InProgress') {
      const hmrcLink = document.querySelector('[href="https://www.tax.service.gov.uk/ask-hmrc/chat/child-benefit"]');
      const breakTag = document.querySelectorAll('br');

      if (hmrcLink || breakTag.length) {
        hmrcLink?.remove();
        breakTag[0]?.remove();
        breakTag[1]?.remove();
      }
    }
  }

  function closeContainer() {
    try {
      const containerUtils = PCore?.getContainerUtils?.();
      const activeContext = containerUtils?.getActiveContainerItemContext?.('app/primary');

      if (activeContext) {
        containerUtils?.closeContainerItem?.(activeContext, {
          skipDirtyCheck: true
        });
      }
    } catch (error) {
      console.warn('Error while closing Pega container:', error);
    }
  }

  function returnedToPortal(showBanner = false, showStart = false) {
    closeContainer();
    setShowPega(false);
    setShowLandingPage(true);
    setCurrentDisplay('landingpage');
    setShowPortalBanner(showBanner);
    setAssignmentCancelled(false);
    setStartClaimClicked(false);
    setForceShowStartClaim(showStart);
    setSummaryPageContent({
      content: null,
      title: null,
      banner: null
    });
  }

  async function returnedToPortalAppNameClick(showBanner = false) {
    closeContainer();
    setAssignmentCancelled(false);
    setStartClaimClicked(false);
    setSummaryPageContent({
      content: null,
      title: null,
      banner: null
    });

    let isShuttered = false;
    try {
      isShuttered = await getServiceShutteredStatus();
    } catch (e) {
      console.error(e);
    }

    setShutterServicePage(isShuttered);

    if (isShuttered) {
      setShowPega(false);
      setShowLandingPage(false);
      return;
    } else {
      setShowPortalBanner(showBanner);
      setShowLandingPage(true);
      setCurrentDisplay('landingpage');
    }

    const sessionFlag = sessionStorage.getItem('isStartClaimPage');
    if (sessionFlag) {
      sessionStorage.removeItem('isStartClaimPage');
    }
  }

  useEffect(() => {
    if (assignmentCancelled) {
      // user clicked save and come back later link
      const showBanner = true;
      returnedToPortal(showBanner, false);
    }
  }, [assignmentCancelled]);

  useEffect(() => {
    function handleClick(e) {
      const targetId = e.target.id;
      if (targetId === 'homepage') {
        e.preventDefault();
        returnedToPortal(false);
        setShowPortalPageDefault(true);
      }
    }

    const currentSummaryPageRef = summaryPageRef.current;
    if (currentSummaryPageRef) {
      currentSummaryPageRef.addEventListener('click', handleClick);
    }
    return () => {
      if (currentSummaryPageRef) {
        currentSummaryPageRef.removeEventListener('click', handleClick);
      }
    };
  }, [summaryPageContent]);

  useEffect(() => {
    if (!pCoreReady) {
      setPageContentReady(false);
      return;
    } else {
      setPageContentReady(true);
    }

    setShowResolutionScreen(false);

    if (shutterServicePage) {
      setCurrentDisplay('shutterpage');
    } else if (showLandingPage && pCoreReady) {
      setCurrentDisplay('landingpage');
    } else if (showPega) {
      setCurrentDisplay('pegapage');
    } else if (showResolutionPage) {
      setShowResolutionScreen(true);

      setSummaryPageContent({
        content: null,
        title: null,
        banner: null
      });
      setCurrentDisplay('resolutionpage');
      getSdkConfig().then(config => {
        PCore.getRestClient()
          .invokeCustomRestApi(
            `${config.serverConfig.infinityRestServerUrl}/api/application/v2/cases/${caseId}?pageName=SubmissionSummary`,
            {
              method: 'GET',
              body: {},
              headers: {},
              withoutDefaultHeaders: false
            },
            ''
          )
          .then(response => {
            const typedResponse = response as any;
            PCore.getPubSubUtils().unsubscribe('languageToggleTriggered', 'summarypageLanguageChange');
            const summaryData: any[] = typedResponse.data.data.caseInfo.content.ScreenContent.LocalisedContent;
            const currentLang = sessionStorage.getItem('rsdk_locale')?.slice(0, 2).toUpperCase() || 'EN';

            setSummaryPageContent(summaryData.find(data => data.Language === currentLang));
            PCore.getPubSubUtils().subscribe(
              'languageToggleTriggered',
              ({ language }) => {
                setSummaryPageContent(summaryData.find(data => data.Language === language.toUpperCase()));
              },
              'summarypageLanguageChange'
            );
          })
          .catch(() => {
            return false;
          });
      });
    } else if (serviceNotAvailable) {
      setCurrentDisplay('servicenotavailable');
    } else if (containerClosed) {
      // Back link action for submitted cases
      setShowPortalBanner(false);
      setCurrentDisplay('landingpage');
    } else {
      setCurrentDisplay('loading');
    }

    if (!showPega) {
      setPageTitle();
    }
  }, [showResolutionPage, showPega, shutterServicePage, serviceNotAvailable, pCoreReady, showLandingPage, containerClosed]);

  useEffect(() => {
    const pyAssignmentID = sessionStorage.getItem('assignmentID');
    const startClaimPageSet = sessionStorage.getItem('isStartClaimPage');
    if (startClaimPageSet === 'true') {
      setForceShowStartClaim(true);
    } else {
      setForceShowStartClaim(false);
    }
    if (shutterServicePage) {
      return;
    }
    if (pyAssignmentID && pCoreReady && pyAssignmentID !== 'undefined') {
      const container = pConnect?.getContainerName();
      const target = `${PCore?.getConstants().APP.APP}/${container}`;
      const openAssignmentOptions = { pageName: '', channelName: '' };
      const assignmentID = sessionStorage.getItem('assignmentID');
      PCore.getMashupApi().openAssignment(assignmentID, target, openAssignmentOptions);
      setShowLandingPage(false);
    }
  }, [pCoreReady, showPega, startClaimClicked, shutterServicePage]);

  useEffect(() => {
    if (!showPega || !pCoreReady || !startClaimClicked) return;

    console.log('Initializing mashup before case start');

    renderRootComponent();

    const startingFields = {
      NotificationLanguage: sessionStorage.getItem('rsdk_locale')?.slice(0, 2) || 'en'
    };

    PCore.getMashupApi().createCase('HMRC-ChB-Work-EducationStart', PCore.getConstants().APP.APP, {
      startingFields,
      pageName: '',
      channelName: ''
    });

    console.log('createCase triggered');
  }, [showPega, pCoreReady, startClaimClicked]);

  useEffect(() => {
    const eventHandler = () => {
      PCore.onPCoreReady(() => {
        if (!pCoreReady) {
          PCore?.getPubSubUtils().subscribe('CustomAssignmentFinished', removeHmrcLink, 'CustomAssignmentFinished');
          PCore.getPubSubUtils().subscribe(
            PCore.getConstants().PUB_SUB_EVENTS.CONTAINER_EVENTS.CLOSE_CONTAINER_ITEM,
            () => {
              setShowPega(false);
            },
            'showStartPageOnCloseContainerItem'
          );
        }
      });
      settingTimerConfig();
      PCore.getStore().subscribe(() => staySignedIn(setShowTimeoutModal, '', null, false, true, currentDisplay === 'resolutionpage'));

      PCore?.getPubSubUtils().subscribe(
        'showPortalScreenOnBackPress',
        ({ isComingFromEduStartPages }) => {
          returnedToPortal(true, isComingFromEduStartPages);
        },
        'showPortalScreenOnBackPress'
      );
    };
    document.addEventListener('SdkConstellationReady', eventHandler);

    return () => {
      PCore?.getPubSubUtils().unsubscribe('CustomAssignmentFinished', 'CustomAssignmentFinished');
      PCore.getPubSubUtils().unsubscribe(
        PCore.getConstants().PUB_SUB_EVENTS.CONTAINER_EVENTS.CLOSE_CONTAINER_ITEM,
        'showStartPageOnCloseContainerItem'
      );
      document.removeEventListener('SdkConstellationReady', eventHandler);
    };
  }, []);

  // Function to force re-render the pega Root component
  const forceRefreshRootComponent = () => {
    renderRootComponent();
  };

  useEffect(() => {
    if (Object.keys(rootProps).length) {
      PCore.getPubSubUtils().subscribe('forceRefreshRootComponent', forceRefreshRootComponent, 'forceRefreshRootComponent');
    }
    return () => {
      PCore?.getPubSubUtils().unsubscribe('forceRefreshRootComponent', 'forceRefreshRootComponent');
    };
  }, [rootProps]);

  if (currentDisplay === 'servicenotavailable') {
    return (
      <>
        <PageLayout
          appname={t('EDUCATION_START')}
          handleSignout={handleSignout}
          serviceLink='education/start'
          appNameClick={returnedToPortalAppNameClick}
        >
          <ServiceNotAvailableTryAgain />
        </PageLayout>
      </>
    );
  } else {
    return (
      <AppContextEducation.Provider
        value={{
          appBacklinkProps: {},
          serviceParam: educationStartParam,
          serviceName: serviceNameAndHeader,
          appNameHeader: serviceNameAndHeader
        }}
      >
        <TimeoutPopup
          show={showTimeoutModal}
          staySignedinHandler={() => staySignedIn(setShowTimeoutModal, claimsListApi, null, false, true, currentDisplay === 'resolutionpage')}
          signoutHandler={triggerLogout}
          isAuthorised
        />
        <PageLayout
          handleSignout={handleSignout}
          appname={t('EDUCATION_START')}
          serviceLink='education/start'
          appNameClick={returnedToPortalAppNameClick}
          researchBannerSignupLink={bShowResolutionScreen ? getResearchBannerSignupLink('BannerList_HMRC_Child_benefit_16_19', i18n.language) : ''}
        >
          <>
            <div
              id='pega-part-of-page'
              style={{
                display: showPega || currentDisplay === 'pegapage' ? 'block' : 'none'
              }}
            >
              <div id='pega-root' className='education-start'></div>
            </div>
            <LoadingWrapper
              pageIsLoading={!pageContentReady && currentDisplay !== 'pegapage'}
              spinnerProps={{ bottomText: t('LOADING'), size: '30px', label: t('LOADING') }}
            >
              {currentDisplay === 'shutterpage' ? (
                <ShutterServicePage />
              ) : (
                <>
                  {currentDisplay === 'landingpage' && (
                    <Landing
                      handleStartCliam={handleStartCliam}
                      assignmentPConn={pConnect}
                      showPortalBanner={showPortalBanner}
                      setShowLandingPage={setShowLandingPage}
                      showPortalPageDefault={showPortalPageDefault}
                      setShowPortalPageDefault={setShowPortalPageDefault}
                      setShutterServicePage={setShutterServicePage}
                      setShowPortalBanner={setShowPortalBanner}
                      showforceStartClaim={showforceStartClaim}
                    />
                  )}
                  {currentDisplay === 'resolutionpage' && (
                    <SummaryPage
                      summaryContent={summaryPageContent?.Content}
                      summaryTitle={summaryPageContent?.Title}
                      summaryBanner={summaryPageContent?.Banner}
                      backlinkProps={{}}
                      ref={summaryPageRef}
                    />
                  )}
                </>
              )}
            </LoadingWrapper>
          </>
        </PageLayout>
      </AppContextEducation.Provider>
    );
  }
};
export default EducationStartCase;
