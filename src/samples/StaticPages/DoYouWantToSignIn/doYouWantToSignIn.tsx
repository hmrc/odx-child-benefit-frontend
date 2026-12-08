import React, { useState, useEffect } from 'react';
import PageLayout from '../../../components/AppComponents/PageLayout';
import MainWrapper from '../../../components/BaseComponents/MainWrapper';
import '../../../../assets/css/appStyles.scss';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ErrorSummary, RadioButtonGroup } from 'hmrc-gds-react-components';
import setPageTitle from '../../../components/helpers/setPageTitleHelpers';
import useTranslatedStaticPageError from '../../../components/helpers/hooks/useTranslatedStaticPageError';
import { ChatBot } from 'hmrc-odx-features-and-functions';
import { mdtpSessionID, nonceID } from '../../../components/helpers/constants';
import { nuanceConfig } from '../../../components/helpers/utils';
import useNuanceConfig from '../../../components/helpers/hooks/useNuanceConfig';
import useClearChatBotSession from '../../../components/helpers/hooks/useChatBotSession';

export default function DoYouWantToSignIn() {
  const [errorMsg, setErrorMsg] = useState('');
  const { t } = useTranslation();
  const navigate = useNavigate();
  const lang = sessionStorage.getItem('rsdk_locale')?.substring(0, 2) || 'en';
  const doYouWantToSignInId = 'doYouWantToSignIn';
  const translatedError = useTranslatedStaticPageError(
    'SELECT_YES_IF_YOU_WANT_TO_SIGN_IN',
    lang,
    errorMsg
  );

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
      label: t('YES')
    },
    {
      value: 'no',
      label: t('NO')
    }
  ];

  function resetError() {
    setErrorMsg('');
  }

  function handleSubmit() {
    const selectedOption = document.querySelector('input[name="doYouWantToSignIn"]:checked');
    if (selectedOption) {
      const selectedOptionValue = selectedOption.getAttribute('value');
      if (selectedOptionValue === 'yes') {
        navigate('/');
      } else {
        navigate('/are-you-sure-to-continue-without-sign-in');
      }
    } else {
      setErrorMsg(t('SELECT_YES_IF_YOU_WANT_TO_SIGN_IN'));
    }
  }

  const hintText = <><p className="govuk-body">{t('YOU_CAN_CREATE_A_PERSONAL_GOVT')}.</p>
    <p className="govuk-body">{t('WHEN_YOU_SIGN_IN_YOU_CAN')}:</p>
    <ul className="govuk-list govuk-list--bullet">
      <li>{t('RECIEVE_YOUR_CHB_PAYMENT_SOONER')}</li>
      <li>{t('SAVE_PROGRESS_AND_RETURN_TO_IT_LATER')}</li>
      <li>{t('COMPLETE_THE_CHB_APPLICATION_FORM_QUICKLY')}</li>
      <li>{t('RECEIVE_TEXT_MESSAGE_UPDATES')}</li>
    </ul></>;

  const errorMessageDetails = [{ message: translatedError, targetFieldId: doYouWantToSignInId }];

  // Initialize Nuance config with custom hook
  const { config } = useNuanceConfig({ pageMarker: '38381792' });

  // clear chatbot session when leaving this page
  useClearChatBotSession();

  useEffect(() => {
    if (config) {
      nuanceConfig(config);
    }
  }, [config]);

  return (
    <>
      <PageLayout appname={t('CLAIM_CHILD_BENEFIT')} serviceLink='ua' handleBackClick={e => {
        e.preventDefault();
        navigate(-1);
      }}
        key='doYouWantToSignInBackLink'
        backLink>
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
              name='doYouWantToSignIn'
              id={doYouWantToSignInId}
              value=''
              options={radioOptions}
              hintText={hintText}
              legendIsHeading
              errorText={translatedError}
              label={t('DO_YOU_WANT_TO_SIGN_IN')}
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
};
