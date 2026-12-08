import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageLayout from '../../../components/AppComponents/PageLayout';
import { useTranslation } from 'react-i18next';
import MainWrapper from '../../../components/BaseComponents/MainWrapper';
import '../../../../assets/css/appStyles.scss';
import { ErrorSummary, RadioButtonGroup } from 'hmrc-gds-react-components';
import { ChatBot } from 'hmrc-odx-features-and-functions';
import setPageTitle from '../../../components/helpers/setPageTitleHelpers';
import useTranslatedStaticPageError from '../../../components/helpers/hooks/useTranslatedStaticPageError';
import { mdtpSessionID, nonceID } from '../../../components/helpers/constants';
import { nuanceConfig, } from '../../../components/helpers/utils';
import useNuanceConfig from '../../../components/helpers/hooks/useNuanceConfig';
import useClearChatBotSession from '../../../components/helpers/hooks/useChatBotSession';

export default function RecentlyClaimedChildBenefit() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState('');
  const serviceTypeId = 'serviceType';
  const lang = sessionStorage.getItem('rsdk_locale')?.substring(0, 2) || 'en';
  // Initialize Nuance config with custom hook
  const { config } = useNuanceConfig({ pageMarker: '38381790' });

  // clear chatbot session when leaving this page
  useClearChatBotSession();

  const translatedError = useTranslatedStaticPageError(
    'SELECT_CHILD_BENEFIT_SERVICE',
    lang,
    errorMsg
  );

  useEffect(() => {
    const setPageTitleTimeout = setTimeout(() => {
      clearInterval(setPageTitleTimeout);
      if (errorMsg.length > 0) {
        setPageTitle(true);
      } else {
        setPageTitle();
      }
    }, 500);
  }, [errorMsg, lang]);

  const radioOptions = [
    {
      value: 'makeanewclaim',
      label: t('MAKE_A_NEW_CLAIM')
    },
    {
      value: 'addchildtoexistingclaim',
      label: t('ADD_CHILD_TO_EXISTING_CLAIM')
    },
    {
      value: 'checkonprogressofclaim',
      label: t('CHECK_PROGRESS_OF_SUBMITTED_CLAIM')
    },
    {
      value: 'viewmyproofofentitlement',
      label: t('VIEW_MY_PROOF_OF_ENTITLEMENT')
    },
    {
      value: 'restartyourpayments',
      label: t('RESTART_MY_PAYMENTS')
    },
    {
      value: 'stopyourpayments',
      label: t('STOP_MY_PAYMENTS')
    }
  ];

  function resetError() {
    setErrorMsg('');
  }

  function routeToService() {
    const selectedOption = document.querySelector('input[name="serviceType"]:checked');
    if (selectedOption) {
      const selectedOptionValue = selectedOption.getAttribute('value');
      switch (selectedOptionValue) {
        case 'makeanewclaim':
          navigate('/sign-in-to-government-gateway');
          break;
        case 'addchildtoexistingclaim':
          navigate('/sign-in-to-government-gateway');
          break;
        case 'checkonprogressofclaim':
          navigate('/check-on-claim');
          break;
        case 'viewmyproofofentitlement':
          window.location.assign(
            'https://www.tax.service.gov.uk/child-benefit/view-proof-entitlement'
          );
          break;
        case 'restartyourpayments':
          window.location.assign(
            'https://www.gov.uk/child-benefit-tax-charge/restart-child-benefit'
          );
          break;
        case 'stopyourpayments':
          window.location.assign('https://www.gov.uk/child-benefit-tax-charge/stop-child-benefit');
          break;
        default:
          break;
      }
    } else {
      setErrorMsg(t('SELECT_CHILD_BENEFIT_SERVICE'));
    }
  }

  useEffect(() => {
    if (config) {
      nuanceConfig(config);
    }
  }, [config]);

  const errorMessageDetails = [{ message: translatedError, targetFieldId: serviceTypeId }];
  return (
    <>
      <PageLayout appname={t('CLAIM_CHILD_BENEFIT')} serviceLink='ua' >
        <MainWrapper>
          {errorMsg.length > 0 && (
            <ErrorSummary
              errorDetails={errorMessageDetails}
              heading={t('THERE_IS_A_PROBLEM')}
              autoMoveFocus
            />
          )}
          <form
            onSubmit={e => {
              e.preventDefault();
              routeToService();
            }}
          >
            <RadioButtonGroup
              name='serviceType'
              id={serviceTypeId}
              value=''
              options={radioOptions}
              label={t('WHICH_CHBS_DO_YOU_WANT_TO_USE')}
              legendIsHeading
              errorText={translatedError}
              errorPrefix={t('ERROR')}
            ></RadioButtonGroup>
            <button
              className='govuk-button'
              data-module='govuk-button'
              onClick={resetError}
              type='submit'
            >
              {t('CONTINUE')}
            </button>
          </form>
        </MainWrapper>
        {config?.serverConfig && config?.serverConfig?.nuanceEnabled && (
          <ChatBot
            config={() => nuanceConfig(config)}
            mdtpSessionID={mdtpSessionID}
            nuanceID={nonceID}
          />
        )}
      </PageLayout>
    </>
  );
}
