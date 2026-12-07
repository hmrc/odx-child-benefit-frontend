import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageLayout from '../../../components/AppComponents/PageLayout';
import { useTranslation } from 'react-i18next';
import MainWrapper from '../../../components/BaseComponents/MainWrapper';
import setPageTitle from '../../../components/helpers/setPageTitleHelpers';
import { ErrorSummary, RadioButtonGroup } from 'hmrc-gds-react-components';
import { ChatBot } from 'hmrc-odx-features-and-functions';
import useTranslatedStaticPageError from '../../../components/helpers/hooks/useTranslatedStaticPageError';
import { mdtpSessionID, nonceID } from '../../../components/helpers/constants';
import { nuanceConfig } from '../../../components/helpers/utils';
import useNuanceConfig from '../../../components/helpers/hooks/useNuanceConfig';
import useClearChatBotSession from '../../../components/helpers/hooks/useChatBotSession';

export default function CheckOnClaim() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const lang = sessionStorage.getItem('rsdk_locale')?.substring(0, 2) || 'en';
  const [errorMsg, setErrorMsg] = useState('');
  const typeOfClaimInputId = 'typeOfClaimCheck';
  const translatedError = useTranslatedStaticPageError('SELECT_CHILD_BENEFIT_SERVICE', lang, errorMsg);
  // Initialize Nuance config with custom hook
  const { config } = useNuanceConfig({ pageMarker: '38381794' });

  // clear chatbot session when leaving this page
  useClearChatBotSession();

  useEffect(() => {
    const setPageTitleInterval = setInterval(() => {
      clearInterval(setPageTitleInterval);
      setPageTitle();
    }, 500);
  }, [lang]);

  const radioOptions = [
    {
      value: 'viewmysavedorsubmittedclaims',
      label: t('VIEW_MY_SAVED_OR_SUBMITTED_CLAIMS')
    },
    {
      value: 'checkwhenicanexpectareply',
      label: t('CHECK_WHEN_I_CAN_EXPECT_A_REPLY')
    }
  ];

  function resetError() {
    setErrorMsg('');
  }

  function routeToService() {
    const selectedOption = document.querySelector('input[name="typeOfClaimCheck"]:checked');

    if (selectedOption) {
      const selectedOptionValue = selectedOption.getAttribute('value');

      switch (selectedOptionValue) {
        case 'viewmysavedorsubmittedclaims':
          navigate('/');
          break;
        case 'checkwhenicanexpectareply':
          window.location.assign('https://www.gov.uk/guidance/check-when-you-can-expect-a-reply-from-hmrc');
          break;
        default:
          break;
      }
    } else {
      setErrorMsg(t('SELECT_CHILD_BENEFIT_SERVICE'));
    }
  }

  const errorMessageDetails = [{ message: translatedError, targetFieldId: typeOfClaimInputId }];

  useEffect(() => {
    if (config) {
      nuanceConfig(config);
    }
  }, [config]);

  return (
    <>
      <PageLayout
        appname={t('CLAIM_CHILD_BENEFIT')}
        serviceLink='ua'
        handleBackClick={e => {
          e.preventDefault();
          navigate(-1);
        }}
        key='CheckOnClaimBacklink'
        backLink
      >
        <MainWrapper>
          {errorMsg.length > 0 && <ErrorSummary errorDetails={errorMessageDetails} heading={t('THERE_IS_A_PROBLEM')} autoMoveFocus />}
          <form
            onSubmit={e => {
              e.preventDefault();
              routeToService();
            }}
          >
            <RadioButtonGroup
              name='typeOfClaimCheck'
              id={typeOfClaimInputId}
              value=''
              options={radioOptions}
              label={t('HOW_DO_YOU_WANT_TO_CHECK_ON_YOUR_CLAIM')}
              legendIsHeading
              errorText={translatedError}
              errorPrefix={t('ERROR')}
            ></RadioButtonGroup>
            <button className='govuk-button' data-module='govuk-button' onClick={resetError} type='submit'>
              {t('CONTINUE')}
            </button>
          </form>
        </MainWrapper>
        {config?.serverConfig && config?.serverConfig?.nuanceEnabled && (
          <ChatBot config={() => nuanceConfig(config)} mdtpSessionID={mdtpSessionID} nuanceID={nonceID} />
        )}
      </PageLayout>
    </>
  );
}
