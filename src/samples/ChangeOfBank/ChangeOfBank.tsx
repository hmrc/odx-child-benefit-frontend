import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginIfNecessary, sdkIsLoggedIn, getSdkConfig } from '@pega/auth/lib/sdk-auth-manager';
import PageLayout from '../../components/AppComponents/PageLayout';
import { useTranslation } from 'react-i18next';
import setPageTitle, { registerServiceName } from '../../components/helpers/setPageTitleHelpers';
import useHMRCExternalLinks from '../../components/helpers/hooks/HMRCExternalLinks';
import { getServiceShutteredStatus, triggerLogout } from '../../components/helpers/utils';
import TimeoutPopup from '../../components/AppComponents/TimeoutPopup';
import { initTimeout } from '../../components/AppComponents/TimeoutPopup/timeOutUtils';
import { useStartMashup } from '../EducationStart/reuseables/PegaSetup';
import StartPage from './StartPage';
import SummaryPage from '../../components/AppComponents/SummaryPage';
import ShutteredServiceWrapper from '../../components/AppComponents/ShutterService/ShutteredServiceWrapper';
import useTimeoutTimer from '../../components/helpers/hooks/useTimeoutTimer';
import LoadingWrapper from '../../components/AppComponents/LoadingSpinner/LoadingWrapper';

interface SubmissionSummaryResponse {
  data: {
    data: {
      caseInfo: {
        content: {
          ScreenContent: {
            LocalisedContent: any[];
          };
        };
      };
    };
  };
}

export default function ChangeOfBank() {
  const navigate = useNavigate();
  const [showTimeoutModal, setShowTimeoutModal] = useState(false);
  const [summaryPageContent, setSummaryPageContent] = useState<any>({
    content: null,
    title: null,
    banner: null
  });
  const [pageContentReady, setPageContentReady] = useState(false);

  const { t } = useTranslation();
  useHMRCExternalLinks();

  registerServiceName('CHB_HOMEPAGE_HEADING');
  const onRedirectDone = () => {
    navigate('/change-of-bank');
    // appName and mainRedirect params have to be same as earlier invocation
    loginIfNecessary({ appName: 'ChB', mainRedirect: true });
  };

  const {
    showPega,
    setShowPega,
    caseId,
    showResolutionPage,
    renderRootComponent,
    rootProps,
    assignmentPConnect,
    pCoreReady
  } = useStartMashup(onRedirectDone, {
    appBacklinkProps: {}
  });

  useTimeoutTimer(setShowTimeoutModal);

  const [serviceIsShuttered, setServiceIsShuttered] = useState<boolean>(null);

  useEffect(() => {
    const getShutteredService = async () => {
      const status: boolean = await getServiceShutteredStatus();
      setServiceIsShuttered(status);
    };
    if (assignmentPConnect) {
      getShutteredService();
    }
  }, [showPega]);

  useEffect(() => {
    setPageContentReady(pCoreReady);
  }, [pCoreReady]);

  useEffect(() => {
    if (showResolutionPage) {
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

            PCore.getPubSubUtils().unsubscribe(
              'languageToggleTriggered',
              'summarypageLanguageChange'
            );


            const typedResponse = response as SubmissionSummaryResponse;

            const summaryData =
              typedResponse.data.data.caseInfo.content.ScreenContent.LocalisedContent;

            const currentLang =
              sessionStorage.getItem('rsdk_locale')?.slice(0, 2).toUpperCase() || 'EN';

            setSummaryPageContent(summaryData.find(data => data.Language === currentLang));

            PCore.getPubSubUtils().subscribe(
              'languageToggleTriggered',
              ({ language }) => {
                setSummaryPageContent(
                  summaryData.find(data => data.Language === language.toUpperCase())
                );
              },
              'summarypageLanguageChange'
            );

          });
      });
    }
    if (!showPega) {
      setPageTitle();
    }
  }, [pageContentReady, showResolutionPage, showPega]);


  const handleStartCOB = () => {
    console.log('Start clicked');
    setShowPega(true);
  };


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


  useEffect(() => {
    if (!showPega) return;

    console.log('Initializing mashup + case');

    const init = async () => {
      try {
        renderRootComponent();

        const isShuttered = await getServiceShutteredStatus();
        console.log('Shuttered:', isShuttered);

        if (isShuttered) return;

        const rawLocale = sessionStorage.getItem('rsdk_locale');
        const safeLocale =
          rawLocale && rawLocale !== 'undefined' && rawLocale !== 'null'
            ? rawLocale
            : 'en';

        const startingFields = {
          NotificationLanguage: safeLocale
        };

        PCore.getMashupApi().createCase(
          'HMRC-ChB-Work-ChBChangeOfBank',
          PCore.getConstants().APP.APP,
          {
            startingFields
          }
        );

        console.log('createCase triggered');

      } catch (err) {
        console.error('Error starting case', err);
      }
    };

    init();

  }, [showPega]);


  return (
    <>
      <PageLayout
        appname={t('CHB_HOMEPAGE_HEADING')}
        handleSignout={handleSignout}
        serviceLink='change-of-bank'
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
        {sdkIsLoggedIn() && (
          <ShutteredServiceWrapper serviceIsShuttered={serviceIsShuttered}>
            <LoadingWrapper
              pageIsLoading={!pageContentReady}
              spinnerProps={{ bottomText: t('LOADING'), size: '30px', label: t('LOADING') }}
            >
              <>
                {!showPega && <StartPage handleStartCOB={handleStartCOB} />}
                <div id='pega-part-of-page'>
                  <div id='pega-root'></div>
                </div>
                {showResolutionPage && (
                  <SummaryPage
                    summaryContent={summaryPageContent.Content}
                    summaryTitle={summaryPageContent.Title}
                    summaryBanner={summaryPageContent.Banner}
                    backlinkProps={{}}
                  />
                )}
              </>
            </LoadingWrapper>
          </ShutteredServiceWrapper>
        )}
      </PageLayout>
    </>
  );
}
