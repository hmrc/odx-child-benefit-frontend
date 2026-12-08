import { useState, useEffect } from 'react';
import PageLayout from '../../../components/AppComponents/PageLayout';
import MainWrapper from '../../../components/BaseComponents/MainWrapper';
import '../../../../assets/css/appStyles.scss';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ErrorSummary, RadioButtonGroup, WarningText, Heading } from 'hmrc-gds-react-components';
import setPageTitle, { registerServiceName } from '../../../components/helpers/setPageTitleHelpers';
import AppContextEducation from '../../EducationStart/reuseables/AppContextEducation';
import { edStartJourney, claimParameter } from '../../../components/helpers/constants';

export default function DoYouWantToSignInEdStart() {
  const [errorMsg, setErrorMsg] = useState(false);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const doYouWantToSignInId = 'doYouWantToSignInEdStart';
  const translatedError = t('ED_START_UA_SELECT_IF_YOU_WANT_TO_SIGN_IN_OR_NOT');
  registerServiceName('EDUCATION_START');

  useEffect(() => {
    const setPageTitleTimeout = setTimeout(() => {
      setPageTitle(errorMsg);
    }, 500);
    return () => clearTimeout(setPageTitleTimeout);
  }, [translatedError, errorMsg]);


  const radioOptions = [
    {
      value: 'yes',
      label: t('ED_START_UA_SIGN_IN_TO_EXTEND_CHB')
    },
    {
      value: 'no',
      label: t('ED_START_UA_CONTINUE_WITHOUT_SIGNING_IN')
    }
  ];

  function resetError() {
    setErrorMsg(false);
  }

  function handleSubmit() {
    const selectedOption = document.querySelector('input[name="doYouWantToSignInEdStart"]:checked');
    if (selectedOption) {
      const selectedOptionValue = selectedOption.getAttribute('value');
      if (selectedOptionValue === 'yes') {
        navigate('/education/start');
      } else {
        navigate('/education/start/ua/start-page');
      }
    } else {
      setErrorMsg(true);
    }
  }

  const renderBody = (<><Heading className="govuk-heading-l" headingLevel={1}>{t('ED_START_UA_DO_YOU_WANT_TO_SIGN_IN')}</Heading>
    <p className="govuk-body">{t('ED_START_UA_SAVE_TIME_SIGNING')}</p>
    <p className="govuk-body">{t('ED_START_UA_YOU_CAN_USE_YOUR_GOVERNMENT_GATEWAY_OR_GOV_UK_ONE_LOGIN')}</p>
    <WarningText iconFallbackText={t('GDS_INFO_WARNING')}>
      {t('ED_START_UA_CONTINUE_WITHOUT_SIGNING_IN_DETAILS')}
    </WarningText>
  </>);

  const errorMessageDetails = [{ message: translatedError, targetFieldId: doYouWantToSignInId }];

  return (
    <AppContextEducation.Provider
      value={{
        appBacklinkProps: {},
        serviceParam: claimParameter,
        serviceName: edStartJourney,
        appNameHeader: edStartJourney
      }}
    >
      <PageLayout
        appname={t('ED_START_UA_EXTEND_CHILD_BENEFIT')}
        appNameClick={() => { navigate(0); }}
        serviceLink="/education/start"
        handleBackClick={e => {
          e.preventDefault();
          navigate(-1);
        }}
        key='doYouWantToSignInBackLink'
        backLink
      >
        <MainWrapper>
          {errorMsg && (
            <ErrorSummary
              errorDetails={errorMessageDetails}
              heading={t('THERE_IS_A_PROBLEM')}
              autoMoveFocus
            />
          )}
          {renderBody}
          <form
            onSubmit={e => {
              e.preventDefault();
              handleSubmit();
            }}
          >
            <RadioButtonGroup
              name={doYouWantToSignInId}
              id={doYouWantToSignInId}
              options={radioOptions}
              legendIsHeading={false}
              legendClassOverrides='govuk-fieldset__legend--m'
              errorText={errorMsg ? translatedError : ''}
              errorPrefix={t('ERROR')}
              label={t('ED_START_UA_HOW_DO_YOU_WANT_TO_CONTINUE')}
            ></RadioButtonGroup>
            <button
              className='govuk-button'
              data-module='govuk-button'
              onClick={resetError}
              type='submit'
            >
              {t('CONTINUE')}
            </button>
          </form >
        </MainWrapper >

      </PageLayout>
    </AppContextEducation.Provider >
  );
};
