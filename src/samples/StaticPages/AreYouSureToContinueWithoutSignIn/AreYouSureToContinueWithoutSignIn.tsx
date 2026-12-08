import React, { useState, useEffect } from 'react';
import PageLayout from '../../../components/AppComponents/PageLayout';
import MainWrapper from '../../../components/BaseComponents/MainWrapper';
import '../../../../assets/css/appStyles.scss';
import { BackLink, ErrorSummary, RadioButtonGroup } from 'hmrc-gds-react-components';
import { ChatBot } from 'hmrc-odx-features-and-functions';

import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import setPageTitle from '../../../components/helpers/setPageTitleHelpers';
import { getSdkConfig } from '@pega/auth/lib/sdk-auth-manager';
import useTranslatedStaticPageError from '../../../components/helpers/hooks/useTranslatedStaticPageError';
import { mdtpSessionID, nonceID } from '../../../components/helpers/constants';
import { nuanceConfig } from '../../../components/helpers/utils';
import useNuanceConfig from '../../../components/helpers/hooks/useNuanceConfig';
import useClearChatBotSession from '../../../components/helpers/hooks/useChatBotSession';

export default function AreYouSureToContinueWithoutSignIn() {
  const [errorMsg, setErrorMsg] = useState('');
  const { t } = useTranslation();
  const navigate = useNavigate();
  const lang = sessionStorage.getItem('rsdk_locale')?.substring(0, 2) || 'en';
  const signInId = 'areYouSureToContinueWoSignIn';
  const translatedError = useTranslatedStaticPageError(
    'SELECT_YES_IF_YOU_WANT_TO_CONTINUE_WO_SIGN_IN',
    lang,
    errorMsg
  );
  // Initialize Nuance config with custom hook
  const { config } = useNuanceConfig({ pageMarker: '38381794' });

  // clear chatbot session when leaving this page
  useClearChatBotSession();

  useEffect(() => {
    const setPageTitleInterval = setInterval(() => {
      clearInterval(setPageTitleInterval);
      if (errorMsg.length > 0) {
        setPageTitle(true);
      } else {
        setPageTitle();
      }
    }, 500);
  }, [errorMsg, lang]);

  const radioOptions = [
    {
      value: 'yes',
      label: `${t('YES')}, ${t('I_WANT_TO_CONTINUE_WITHOUT_SIGN_IN')}`
    },
    {
      value: 'no',
      label: `${t('NO')}, ${t('I_WANT_TO_SIGN_IN')}`
    }
  ];

  function resetError() {
    setErrorMsg('');
  }

  useEffect(() => {
    if (config) {
      nuanceConfig(config);
    }
  }, [config]);


  function handleSubmit() {
    const selectedOption = document.querySelector(
      'input[name="areYouSureToContinueWoSignIn"]:checked'
    );
    if (selectedOption) {
      const selectedOptionValue = selectedOption.getAttribute('value');
      if (selectedOptionValue === 'yes') {
        getSdkConfig().then(sdkConfig => {
          if (sdkConfig?.isUnauthRouteToPega) {
            navigate('/ua');
            window.location.reload();
          } else {
            window.location.assign(
              'https://www.tax.service.gov.uk/fill-online/claim-child-benefit/task-list'
            );
          }
        });
      } else {
        navigate('/');
      }
    } else {
      setErrorMsg(t('SELECT_YES_IF_YOU_WANT_TO_CONTINUE_WO_SIGN_IN'));
    }
  }

  const errorMessageDetails = [{ message: translatedError, targetFieldId: signInId }];

  return (
    <>
      <PageLayout appname={t('CLAIM_CHILD_BENEFIT')} serviceLink='ua' >
        <BackLink
          text={t('BACK')}
          handleBackLink={e => {
            e.preventDefault();
            navigate(-1);
          }}
          key='areYouSureToContinueWoSignInBacklink'
        />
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
              handleSubmit();
            }}
          >
            <RadioButtonGroup
              name='areYouSureToContinueWoSignIn'
              id={signInId}
              value=''
              options={radioOptions}
              label={t('ARE_YOU_SURE_YOU_WANT_TO_CONTINUE_WO_SIGN_IN')}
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
