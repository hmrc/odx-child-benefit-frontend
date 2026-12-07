// @ts-nocheck - TypeScript type checking to be added soon
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import StoreContext from '@pega/react-sdk-components/lib/bridge/Context/StoreContext';
import createPConnectComponent from '@pega/react-sdk-components/lib/bridge/react_pconnect';
import { loginIfNecessary, sdkSetAuthHeader, getSdkConfig } from '@pega/auth/lib/sdk-auth-manager';
import { ChatBot } from 'hmrc-odx-features-and-functions';

import { compareSdkPCoreVersions } from '@pega/react-sdk-components/lib/components/helpers/versionHelpers';
import PageLayout from '../../components/AppComponents/PageLayout';
import SummaryPage from '../../components/AppComponents/SummaryPage';
import ConfirmationPage from '../ChildBenefitsClaim/ConfirmationPage';
import setPageTitle, { registerServiceName } from '../../components/helpers/setPageTitleHelpers';
import ServiceNotAvailable from '../../components/AppComponents/ServiceNotAvailable';
import { mdtpSessionID, nonceID, JOURNEYS, chbEdStartUrl } from '../../components/helpers/constants';

import { getSdkComponentMap } from '@pega/react-sdk-components/lib/bridge/helpers/sdk_component_map';
import localSdkComponentMap from '../../../sdk-local-component-map';
import { setCookie } from '../../components/helpers/cookie';
import ShutterServicePage from '../../components/AppComponents/ShutterService/ShutterServicePage';
import {
  staySignedIn,
  clearExistingTimers,
  initTimeout
} from '../../components/AppComponents/TimeoutPopup/timeOutUtils';
import DeleteAnswers from './deleteAnswers';
import TimeoutPopup from '../../components/AppComponents/TimeoutPopup';
import {
  getServiceShutteredStatus,
  scrollToTop,
  triggerLogout,
  getResearchBannerSignupLink
} from '../../components/helpers/utils';
import { loadBundles } from '../../components/helpers/languageToggleHelper';
import LoadingWrapper from '../../components/AppComponents/LoadingSpinner/LoadingWrapper';
import useResetFocus from '../../components/helpers/hooks/resetFocus';
import { nuanceConfig } from '../../components/helpers/utils';
import useNuanceConfig from '../../components/helpers/hooks/useNuanceConfig';
import useClearChatBotSession from '../../components/helpers/hooks/useChatBotSession';
import { createRoot } from 'react-dom/client';
import AppContextEducation from '../EducationStart/reuseables/AppContextEducation';

declare const myLoadMashup: Function;


type UnAuthJourneyProps = {
  casetype: string;
  journey: string;
  serviceName: string;
  serviceLink: string;
  claimsListApi: string;
  operatorIdJourney?: string;
  cookieFooterParameter: string;
};

export default function UnAuthJourney(Unauthprops: UnAuthJourneyProps) {

  const [pConn, setPConn] = useState<any>(null);
  const [bShowPega, setShowPega] = useState(true);
  const [showStartPage, setShowStartPage] = useState(true);
  const [bShowResolutionScreen, setShowResolutionScreen] = useState(false);
  const isConfirmationPageRef = useRef(bShowResolutionScreen);
  const [showTimeoutModal, setShowTimeoutModal] = useState(false);
  const [serviceNotAvailable, setServiceNotAvailable] = useState(false);
  const [shutterServicePage, setShutterServicePage] = useState(false);
  const [showDeletePage, setShowDeletePage] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [assignmentPConn, setAssignmentPConn] = useState(null);
  const navigate = useNavigate();
  const [caseId, setCaseId] = useState('');
  const [rootProps, setRootProps] = useState({});
  const [pageContentReady, setPageContentReady] = useState(false);
  const [caseStarted, setCaseStarted] = useState(false);
  const rootRef = useRef<any>(null);
  const summaryPageRef = useRef<HTMLDivElement>(null);
  const [summaryPageContent, setSummaryPageContent] = useState<any>({
    content: null,
    title: null,
    banner: null
  });

  // props
  const { casetype, journey, serviceLink, serviceName, claimsListApi, operatorIdJourney, cookieFooterParameter } = Unauthprops;

  const { t, i18n } = useTranslation();

  useResetFocus([showStartPage, bShowPega, bShowResolutionScreen, shutterServicePage]);

  // Keep the ref in sync with the latest bShowResolutionScreen value.
  // The timeout/store-subscribe callback uses this ref, and refs do not
  // update automatically like state, so we need this effect to avoid stale data.
  useEffect(() => {
    isConfirmationPageRef.current = bShowResolutionScreen;
  }, [bShowResolutionScreen]);

  // Initialize Nuance config with custom hook
  const { config } = useNuanceConfig({ pageMarker: '38381354' });

  registerServiceName(serviceName);
  // clear chatbot session when leaving this page
  useClearChatBotSession();

  function doRedirectDone() {
    if (journey === JOURNEYS.EDUCATION_START) {
      navigate('/education/start/ua');
    } else {
      navigate('/ua');
    }
    // appName and mainRedirect params have to be same as earlier invocation
    loginIfNecessary({ appName: 'ChB', mainRedirect: true });
  }

  function resetAppDisplay() {
    setShowStartPage(false);
    setShowResolutionScreen(false);
    setServiceNotAvailable(false);
    setShowPega(false);
  }

  function getClaimsCaseID() {
    const context = PCore.getContainerUtils().getActiveContainerItemName(
      `${PCore.getConstants().APP.APP}/primary`
    );
    const caseID = PCore.getStoreValue('.ID', 'caseInfo', context);
    setCaseId(caseID);
  }


  useEffect(() => {
    if (bShowResolutionScreen) {
      clearExistingTimers();
      initTimeout(
        setShowTimeoutModal,
        deleteData,
        false,
        true,
        journey
      );
    }
  }, [bShowResolutionScreen, journey]);


  // TODO - this function will have its pega counterpart for the feature to be completed - part of future story
  function deleteData(): void {
    closeContainer();
    setShowTimeoutModal(false);
    setShowStartPage(false);
    setShowPega(false);
    setShowResolutionScreen(false);
    setShowDeletePage(true);
  }

  function startNow() {
    if (!pConn || bShowPega) return;

    resetAppDisplay();
    setShowPega(true);
    setShowStartPage(false);
  }

  useEffect(() => {
    if (!bShowPega || !pConn || caseStarted) return;

    const pyAssignmentID = sessionStorage.getItem('assignmentID');

    const rawLocale = sessionStorage.getItem('rsdk_locale');

    const locale =
      rawLocale && rawLocale !== 'undefined' && rawLocale !== 'null'
        ? rawLocale
        : 'en';

    const startingFields = {
      NotificationLanguage: locale.startsWith('cy') ? 'cy' : 'en'
    };

    const container = pConn.getContainerName();
    const target = `${PCore.getConstants().APP.APP}/${container}`;

    if (!pyAssignmentID) {

      PCore.getMashupApi()
        .createCase(
          casetype,
          PCore.getConstants().APP.APP,
          {
            startingFields,
            pageName: '',
            channelName: ''
          }
        )
        .then(() => console.log('createCase triggered'))
        .catch((err: Error) => console.log('CreateCase error:', err));
    } else {
      PCore.getMashupApi()
        .openAssignment(pyAssignmentID, target, {
          containerName: container
        })
        .then(() => {
          console.log('openAssignment success');
          scrollToTop();
        })
        .catch((err: Error) => {
          setShowDeletePage(true);
          console.log('OpenAssignment error:', err);
        });
    }

    if (journey === JOURNEYS.EDUCATION_START) {
      sessionStorage.setItem('isComingFromEduStartPages', 'true');
    }

    setCaseStarted(true);
  }, [bShowPega, pConn, caseStarted]);

  useEffect(() => {
    if (showStartPage) {
      startNow();
    }
  }, [showStartPage]);

  useEffect(() => {
    setPageTitle();
  }, [showStartPage, bShowPega, bShowResolutionScreen, shutterServicePage, serviceName]);

  function closeContainer() {
    const containerId =
      PCore.getContainerUtils().getActiveContainerItemContext('app/primary');

    if (containerId) {
      PCore.getContainerUtils().closeContainerItem(containerId, {
        skipDirtyCheck: true
      });
    }

    setShowPega(false);
  }

  function returnToPortalPage() {
    staySignedIn(setShowTimeoutModal, claimsListApi, false);
    resetAppDisplay();
    setShowStartPage(true);
    closeContainer();
  }

  function assignmentFinished() {
    getClaimsCaseID();
    if (!bShowResolutionScreen) {
      PCore.getContainerUtils().closeContainerItem(
        PCore.getContainerUtils().getActiveContainerItemContext('app/primary'),
        { skipDirtyCheck: true }
      );
    }
    resetAppDisplay();
    setShowResolutionScreen(true);
  }

  function cancelAssignment() {
    closeContainer();
    resetAppDisplay();
    setShowStartPage(true);
  }

  async function setShutterStatus(isCalledFromTaskList: boolean) {
    const status = await getServiceShutteredStatus();
    setShutterServicePage(status);
    if (!isCalledFromTaskList) resetAppDisplay();
    if (!status) {
      setShowStartPage(true);
    }
  }

  function establishPCoreSubscriptions() {
    PCore.getPubSubUtils().subscribe(
      PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.END_OF_ASSIGNMENT_PROCESSING,
      () => {
        assignmentFinished();
      },
      'assignmentFinished'
    );

    PCore.getPubSubUtils().subscribe(
      'assignmentFinishedOnTaskListClicked',
      () => {
        setShutterStatus(true);
      },
      'assignmentFinishedOnTaskListClicked'
    );

    PCore.getPubSubUtils().subscribe(
      'staySignedInOnConfirmationScreen',
      () => {
        staySignedIn(setShowTimeoutModal, claimsListApi, deleteData, false, false, true);
      },
      'staySignedInOnConfirmationScreen'
    );

    PCore.getPubSubUtils().subscribe(
      'assignmentFinished',
      () => {
        setShowStartPage(false);
        setShowPega(false);
        const containername = PCore.getContainerUtils().getActiveContainerItemName(
          `${PCore.getConstants().APP.APP}/primary`
        );
        const context = PCore.getContainerUtils().getActiveContainerItemName(
          `${containername}/workarea`
        );
        const status = PCore.getStoreValue('.pyStatusWork', 'caseInfo.content', context);
        if (status === 'Resolved-Discarded') {
          setServiceNotAvailable(true);
          PCore.getContainerUtils().closeContainerItem(context);
        }
      },
      'assignmentFinished'
    );

    PCore.getPubSubUtils().subscribe(
      PCore.getConstants().PUB_SUB_EVENTS.EVENT_CANCEL,
      () => {
        cancelAssignment();
      },
      'cancelAssignment'
    );

    PCore.getPubSubUtils().subscribe(
      PCore.getConstants().PUB_SUB_EVENTS.CONTAINER_EVENTS.CLOSE_CONTAINER_ITEM,
      () => {
        resetAppDisplay();
      },
      'closeContainer'
    );

    PCore.getPubSubUtils().subscribe(
      PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.ASSIGNMENT_OPENED,
      () => {
        resetAppDisplay();
        setShowPega(true);
      },
      'continueAssignment'
    );

    PCore.getPubSubUtils().subscribe(
      PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.CASE_CREATED,
      () => {
        resetAppDisplay();
        setShowPega(true);
      },
      'continueCase'
    );

    PCore.getPubSubUtils().subscribe(
      PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.CREATE_STAGE_SAVED,
      () => {
        cancelAssignment();
      },
      'savedCase'
    );

    PCore.getPubSubUtils().subscribe(
      PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.CASE_OPENED,
      () => {
        resetAppDisplay();
        setShowPega(true);
      },
      'continueCase'
    );
  }

  function RootComponent(props) {
    const PegaConnectObj = createPConnectComponent();
    const thePConnObj = <PegaConnectObj {...props} />;

    const theComp = (
      <StoreContext.Provider
        value={{
          store: PCore.getStore(),
          displayOnlyFA: true,
          isMashup: true,
          setAssignmentPConnect: setAssignmentPConn
        }}
      >
        {thePConnObj}
      </StoreContext.Provider>
    );

    return theComp;
  }

  /**
   * Callback from onPCoreReady that's called once the top-level render object
   * is ready to be rendered
   * @param inRenderObj the initial, top-level PConnect object to render
   */
  function renderRootComponent(inRenderObj) {
    // loadMashup does its own thing so we don't need to do much/anything here
    // // modified from react_root.js render
    const {
      props,
      domContainerID = null,
      componentName,
      portalTarget,
      styleSheetTarget
    } = inRenderObj;

    const thePConn = props.getPConnect();

    setPConn(thePConn);

    let target: any = null;

    if (domContainerID !== null) {
      target = document.getElementById(domContainerID);
    } else if (portalTarget !== null) {
      target = portalTarget;
    }

    // Note: RootComponent is just a function (declared below)
    const Component: any = RootComponent;

    if (componentName) {
      Component.displayName = componentName;
    }

    const theComponent = (
      <Component {...props} portalTarget={portalTarget} styleSheetTarget={styleSheetTarget} />
    );
    if (!target) {
      return;
    }

    if (!rootRef.current) {
      rootRef.current = createRoot(target);
    }
    const root = rootRef.current;
    // Initial render of component passed in (which should be a RootContainer)
    root.render(<React.Fragment>{theComponent}</React.Fragment>);
  }

  /**
   * kick off the application's portal that we're trying to serve up
   */
  async function startMashup() {
    // NOTE: When loadMashup is complete, this will be called.
    PCore.onPCoreReady(renderObj => {
      // Check that we're seeing the PCore version we expect
      compareSdkPCoreVersions();
      establishPCoreSubscriptions();

      initTimeout(setShowTimeoutModal, deleteData, false, bShowResolutionScreen, journey);

      // Subscribe to any store change to reset timeout counter
      PCore.getStore().subscribe(() =>
        staySignedIn(
          setShowTimeoutModal,
          claimsListApi,
          deleteData,
          false,
          false,
          isConfirmationPageRef.current
        )
      );

      // TODO : Consider refactoring 'en_GB' reference as this may need to be set elsewhere
      const lang = sessionStorage.getItem('rsdk_locale') || 'en';

      PCore.getEnvironmentInfo().setLocale(
        lang === 'cy' ? 'cy_GB' : 'en_GB'
      );

      setRootProps(renderObj);
      renderRootComponent(renderObj);

      /* Functionality to set the device id in the header for use in CIP.
      Device id is unique and will be stored on the user device / browser cookie */
    });

    // Initialize the SdkComponentMap (local and pega-provided)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    getSdkComponentMap(localSdkComponentMap).then((theComponentMap: any) => {

      console.log(`SdkComponentMap initialized`);
    });

    setShutterStatus(false);

    // load the Mashup and handle the onPCoreEntry response that establishes the
    //  top level Pega root element (likely a RootContainer)

    myLoadMashup('pega-root', false); // this is defined in bootstrap shell that's been loaded already

    // Preloading bundles for language toggle
    console.log('Preloading language bundles');
    await loadBundles();

    setPageContentReady(true);
  }

  async function setIdsInHeaders(externalID) {
    setCookie('pegaodxei', externalID, 3650);
    const isExternalIdSet = PCore.getRestClient()
      .getHeaderProcessor()
      .registerHeader('externalid', externalID);
    if (isExternalIdSet) {
      // start the portal
      await startMashup();
    }
  }

  async function fetchingIDsForHeader() {
    PCore.getDataPageUtils()
      .getPageDataAsync('D_UserSession', 'root')
      .then(async res => {
        await setIdsInHeaders(res.ExternalId);
        sessionStorage.setItem('externalID', res.ExternalId);
      });
  };

  async function setIdsforHeader() {
    const externalID = sessionStorage.getItem('externalID');

    if (externalID) {
      await setIdsInHeaders(externalID);
    } else {
      await fetchingIDsForHeader();
    }
  }
  // Function to force re-render the pega Root component
  const forceRefreshRootComponent = () => {
    renderRootComponent(rootProps);
  };

  useEffect(() => {
    if (Object.keys(rootProps).length) {
      PCore.getPubSubUtils().subscribe(
        'forceRefreshRootComponent',
        forceRefreshRootComponent,
        'forceRefreshRootComponent'
      );
    }
    return () => {
      PCore?.getPubSubUtils().unsubscribe('forceRefreshRootComponent', 'forceRefreshRootComponent');
    };
  }, [rootProps]);

  useEffect(() => {
    if (bShowResolutionScreen && journey === JOURNEYS.EDUCATION_START) {
      setSummaryPageContent({
        content: null,
        title: null,
        banner: null
      });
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
    }
  }, [bShowResolutionScreen, journey]);

  // One time (initialization) subscriptions and related unsubscribe
  useEffect(() => {
    getSdkConfig().then(sdkConfig => {
      const sdkConfigAuth = sdkConfig.authConfig;
      sdkConfigAuth.authService = sdkConfigAuth.uAuthService;

      if (!sdkConfigAuth.mashupClientId && sdkConfigAuth.customAuthType === 'Basic') {
        // Service package to use custom auth with Basic
        const sB64 = window.btoa(
          `${sdkConfigAuth.mashupUserIdentifier}:${window.atob(sdkConfigAuth.mashupPassword)}`
        );
        sdkSetAuthHeader(`Basic ${sB64}`);
      }

      if (!sdkConfigAuth.mashupClientId && sdkConfigAuth.customAuthType === 'BasicTO') {
        const now = new Date();
        const expTime = new Date(now.getTime() + 5 * 60 * 1000);
        let sISOTime = `${expTime.toISOString().split('.')[0]}Z`;
        const regex = /[-:]/g;
        sISOTime = sISOTime.replace(regex, '');
        // Service package to use custom auth with Basic
        const sB64 = window.btoa(
          `${sdkConfigAuth.mashupUserIdentifier}:${window.atob(sdkConfigAuth.mashupPassword)}:${sISOTime}`
        );
        sdkSetAuthHeader(`Basic ${sB64}`);
      }
      // Login if needed, without doing an initial main window redirect
      if (performance.getEntriesByType('navigation')[0].type === 'reload') {
        sessionStorage.setItem('pageReload', true);
      }
      loginIfNecessary({ appName: 'ChB', mainRedirect: true, redirectDoneCB: doRedirectDone });
    });

    const eventHandler = async () => {
      // ready the header and call startMashup()
      if (sessionStorage.getItem('pageReload') === 'true') {
        setIdsforHeader();
        sessionStorage.removeItem('pageReload');
      } else {
        await fetchingIDsForHeader();
      }
    };

    document.addEventListener('SdkConstellationReady', eventHandler);

    const logoutHandler = () => {
      window.location.href = 'https://www.gov.uk/government/organisations/hm-revenue-customs';
    };
    document.addEventListener('SdkLoggedOut', logoutHandler);

    // Subscriptions can't be done until onPCoreReady.
    // So we subscribe there. But unsubscribe when this
    // component is unmounted (in function returned from this effect)

    return function cleanupSubscriptions() {
      PCore?.getPubSubUtils().unsubscribe(
        PCore.getConstants().PUB_SUB_EVENTS.EVENT_CANCEL,
        'cancelAssignment'
      );
      PCore?.getPubSubUtils().unsubscribe(
        PCore.getConstants().PUB_SUB_EVENTS.ASSIGNMENT_OPENED,
        'continueAssignment'
      );
      PCore?.getPubSubUtils().unsubscribe(
        PCore.getConstants().PUB_SUB_EVENTS.CASE_OPENED,
        'continueCase'
      );

      PCore?.getPubSubUtils().unsubscribe('assignmentFinishedOnTaskListClicked');
      PCore?.getPubSubUtils().unsubscribe('closeContainer');
      PCore?.getPubSubUtils().unsubscribe(
        PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.END_OF_ASSIGNMENT_PROCESSING,
        'assignmentFinished'
      );
      PCore?.getPubSubUtils().unsubscribe('staySignedInOnConfirmationScreen');
      document.removeEventListener('SdkConstellationReady', eventHandler);
      document.removeEventListener('SdkLoggedOut', logoutHandler);

    };
  }, []);

  const renderContent = () => {
    return shutterServicePage ? (
      <ShutterServicePage />
    ) : (
      <>
        <div id='pega-part-of-page'>
          <div id='pega-root'></div>
        </div>
        <LoadingWrapper
          pageIsLoading={!pageContentReady}
          spinnerProps={{ bottomText: t('LOADING'), size: '30px', label: t('LOADING') }}
        >
          {showDeletePage && <DeleteAnswers journey={journey} />}
        </LoadingWrapper>
      </>
    );
  };


  useEffect(() => {
    if (config) {
      nuanceConfig(config);
    }
  }, [config]);

  const handleSignOut = () => {
    const markSessionTimedOut = () => {
      sessionStorage.setItem('hasSessionTimedOut', 'true');
      clearExistingTimers();
    };

    if (bShowResolutionScreen) {
      if (journey === JOURNEYS.EDUCATION_START) {
        markSessionTimedOut();
        closeContainer();
        window.location.href = chbEdStartUrl;
        return;
      }

      triggerLogout();
      return;
    }

    markSessionTimedOut();
    deleteData();
  };



  const resolutionScreens = {
    claim: <ConfirmationPage caseId={caseId} isUnAuth />,
    educationStart: (
      <SummaryPage
        summaryContent={summaryPageContent?.Content}
        summaryTitle={summaryPageContent?.Title}
        summaryBanner={summaryPageContent?.Banner}
        backlinkProps={{}}
        ref={summaryPageRef}
      />
    ),
  };

  return (
    <AppContextEducation.Provider
      value={{
        appBacklinkProps: {},
        serviceParam: cookieFooterParameter,
        serviceName: serviceName,
        appNameHeader: serviceName
      }}
    >
      {!showDeletePage && (
        <TimeoutPopup
          appName={t(serviceName)}
          show={showTimeoutModal}
          staySignedinHandler={() => {
            staySignedIn(
              setShowTimeoutModal,
              claimsListApi,
              deleteData,
              false,
              true,
              bShowResolutionScreen,
              operatorIdJourney
            );
          }}
          signoutHandler={handleSignOut}
          userTimeoutDelete={() => {
            sessionStorage.setItem('hasSessionTimedOut', 'false');
            clearExistingTimers();
            deleteData();
          }}
          isAuthorised={false}
          isConfirmationPage={bShowResolutionScreen}
          journey={journey}
        />
      )}

      <PageLayout
        appname={t(serviceName)}
        serviceLink={serviceLink}
        isPegaApp={bShowPega}
        researchBannerSignupLink={
          bShowResolutionScreen
            ? getResearchBannerSignupLink('BannerList_HMRC_Child_benefit_16_19', i18n.language)
            : ''
        }
        appNameClick={() => {
          sessionStorage.setItem('pageReload', true);
          window.location.href = serviceLink;
        }}
      >
        <div className='govuk-width-container'>
          {serviceNotAvailable ? (
            <ServiceNotAvailable returnToPortalPage={returnToPortalPage} />
          ) : (
            renderContent()
          )}
          {bShowResolutionScreen && resolutionScreens[journey]}
          {
            // Todo: refactor as this is duplicated in a few places
            config?.serverConfig && config?.serverConfig?.nuanceEnabled && (
              <ChatBot
                config={() => nuanceConfig(config)}
                mdtpSessionID={mdtpSessionID}
                nuanceID={nonceID}
              />
            )}
        </div>
      </PageLayout>
    </AppContextEducation.Provider>
  );
};
