import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import LandingPage from './LandingPage';
import setPageTitle, { registerServiceName } from '../../components/helpers/setPageTitleHelpers';
import { getSdkConfig, sdkIsLoggedIn } from '@pega/auth/lib/sdk-auth-manager';
import PageLayout from '../../components/AppComponents/PageLayout';
import AppContext from './reuseables/AppContext';
import { useNavigate } from 'react-router-dom';
import { useStartMashup } from '../EducationStart/reuseables/PegaSetup';
import { loginIfNecessary } from '@pega/auth/lib/sdk-auth-manager';
import useTimeoutTimer from '../../components/helpers/hooks/useTimeoutTimer';
import SummaryPage from '../../components/AppComponents/SummaryPage';
import {
  initTimeout,
  settingTimerConfig
} from '../../components/AppComponents/TimeoutPopup/timeOutUtils';
import { triggerLogout } from '../../components/helpers/utils';
import useHMRCExternalLinks from '../../components/helpers/hooks/HMRCExternalLinks';
import TimeoutPopup from '../../components/AppComponents/TimeoutPopup';
import ShutterServicePageWrapper from '../../components/AppComponents/ShutterService/ShutteredServiceWrapper';
import LoadingWrapper from '../../components/AppComponents/LoadingSpinner/LoadingWrapper';

interface SubmissionSummaryResponse {
  data: {
    data: {
      caseInfo: {
        content: {
          ScreenContent: {
            LocalisedContent: {
              Language: string;
              Content?: any;
              Title?: any;
              Banner?: any;
              [key: string]: any;
            }[];
          };
        };
      };
    };
  };
}


function HighIncomeCase(): JSX.Element {
  const [showLandingPage, setShowLandingPage] = useState<boolean>(true);
  const [currentDisplay, setCurrentDisplay] = useState<
    'pegapage' | 'resolutionpage' | 'servicenotavailable' | 'shutterpage'
  >('pegapage');
  const [pCoreReady, setPCoreReady] = useState(false);
  const [showTimeoutModal, setShowTimeoutModal] = useState(false);
  const [pageContentReady, setPageContentReady] = useState(false);
  const summaryDataRef = useRef<any[]>([]);
  // Holds relevant summary page content (specific language)
  const [summaryPageContent, setSummaryPageContent] = useState<any>({
    content: null,
    title: null,
    banner: null
  });

  const { t } = useTranslation();
  const navigate = useNavigate();
  useHMRCExternalLinks();
  registerServiceName('HICBC_APP_NAME');

  function doRedirectDone() {
    navigate('/hicbc/opt-in');
    // appName and mainRedirect params have to be same as earlier invocation
    loginIfNecessary({
      appName: 'ChB',
      mainRedirect: true
    });
  }

  const {
    showPega,
    setShowPega,
    showResolutionPage,
    caseId,
    renderRootComponent,
    rootProps,
    shutterServicePage
  } = useStartMashup(doRedirectDone, {
    appBacklinkProps: {}
  });

  const startClaim = () => {
    setShowLandingPage(false);
    setShowPega(true);

    const startingFields = {
      NotificationLanguage: sessionStorage.getItem('rsdk_locale')?.slice(0, 2) || 'en'
    };
    const options = {
      startingFields,
      pageName: '',
      channelName: ''
    };
    PCore.getMashupApi().createCase(
      'HMRC-ChB-Work-HICBCPreference',
      PCore.getConstants().APP.APP,
      options
    );
  };

  useEffect(() => {
    if (showPega) {
      setCurrentDisplay('pegapage');
    } else {
      setPageTitle();
    }
    if (!showResolutionPage) {
      return;
    }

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
          const typedResponse = response as SubmissionSummaryResponse;
          const summaryData =
            typedResponse.data.data.caseInfo.content.ScreenContent.LocalisedContent;
          summaryDataRef.current = summaryData;
          const currentLang = sessionStorage.getItem('rsdk_locale')?.slice(0, 2).toUpperCase() || 'EN';
          setSummaryPageContent(summaryData.find(data => data.Language === currentLang));
          PCore.getPubSubUtils().subscribe(
            'languageToggleTriggered',
            ({ language }) => {
              setSummaryPageContent(summaryData.find(data => data.Language === language.toUpperCase()));
            },
            'summarypageLanguageChange'
          );

        }).catch(() => false);
      return () => {
        PCore.getPubSubUtils().unsubscribe('languageToggleTriggered', 'summarypageLanguageChange');
      };
    });

  }, [showResolutionPage, showPega]);

  useEffect(() => {
    setPageContentReady(pCoreReady);
  }, [pCoreReady]);

  /* ***
   * Application specific PCore subscriptions
   *
   * TODO Can this be made into a tidy helper? including its own clean up? A custom hook perhaps
   */
  useEffect(() => {
    const subscribeToCloseContainer = () => {
      PCore.onPCoreReady(() => {
        setPCoreReady(true);
        PCore.getPubSubUtils().subscribe(
          PCore.getConstants().PUB_SUB_EVENTS.CONTAINER_EVENTS.CLOSE_CONTAINER_ITEM,
          () => {
            setShowPega(false);
          },
          'showStartPageOnCloseContainerItem'
        );
      });
      settingTimerConfig();
    };

    document.addEventListener('SdkConstellationReady', subscribeToCloseContainer);

    return () => {
      PCore.getPubSubUtils().unsubscribe(
        PCore.getConstants().PUB_SUB_EVENTS.CONTAINER_EVENTS.CLOSE_CONTAINER_ITEM,
        'showStartPageOnCloseContainerItem'
      );
      document.removeEventListener('SdkConstellationReady', subscribeToCloseContainer);
    };
  }, []);

  function handleSignout() {
    triggerLogout(false);
  }

  // Function to force re-render the pega Root component
  const forceRefreshRootComponent = () => {
    renderRootComponent();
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

  useTimeoutTimer(setShowTimeoutModal);

  return (
    <>
      <PageLayout
        handleSignout={handleSignout}
        appname={t('HICBC_APP_NAME')}
        serviceLink='hicbc/opt-in'
      >
        {sdkIsLoggedIn() && (
          <ShutterServicePageWrapper serviceIsShuttered={shutterServicePage}>
            <>
              <TimeoutPopup
                show={showTimeoutModal}
                staySignedinHandler={() => {
                  setShowTimeoutModal(false);
                  initTimeout(setShowTimeoutModal, false, true, false);
                  // Using operator details call as 'app agnostic' session keep-alive
                  PCore.getUserApi().getOperatorDetails(
                    PCore.getEnvironmentInfo().getOperatorIdentifier()
                  );
                }}
                signoutHandler={triggerLogout}
                isAuthorised
              />
              <AppContext.Provider value={{ appBacklinkProps: {} }}>
                <LoadingWrapper
                  pageIsLoading={!pageContentReady}
                  spinnerProps={{ bottomText: t('LOADING'), size: '30px', label: t('LOADING') }}
                >
                  <>
                    <div id='pega-part-of-page'>
                      <div id='pega-root'></div>
                    </div>
                    {showLandingPage ? (
                      <LandingPage onProceedHandler={startClaim} />
                    ) : (
                      currentDisplay === 'resolutionpage' && (
                        <SummaryPage
                          summaryContent={summaryPageContent.Content}
                          summaryTitle={summaryPageContent.Title}
                          summaryBanner={summaryPageContent.Banner}
                          backlinkProps={{}}
                        />
                      )
                    )}
                  </>
                </LoadingWrapper>
              </AppContext.Provider>
            </>
          </ShutterServicePageWrapper>
        )}
      </PageLayout>
    </>
  );
}
export default HighIncomeCase;
