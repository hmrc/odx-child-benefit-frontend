import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MainWrapper from '../../components/BaseComponents/MainWrapper';
import Button from '../../components/BaseComponents/Button/Button';
import { useTranslation } from 'react-i18next';
import useHMRCExternalLinks from '../../components/helpers/hooks/HMRCExternalLinks';
import { mdtpSessionID, nonceID } from '../../components/helpers/constants';
import { ChatBot } from 'hmrc-odx-features-and-functions';
import { getPath, nuanceConfig } from '../../components/helpers/utils';
import useNuanceConfig from '../../components/helpers/hooks/useNuanceConfig';
import useClearChatBotSession from '../../components/helpers/hooks/useChatBotSession';
import { Heading } from 'hmrc-gds-react-components';

export default function DeleteAnswers({ journey }: { journey: string; }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const getDeletedClaimHeading = () => {
    if (journey === 'educationStart') {
      return t('FOR_YOUR_SECURITY_WE_DELETED_YOUR_EXTENSION_REQUEST');
    } else if (sessionStorage.getItem('hasSessionTimedOut') === 'false') {
      return t('YOU_DELETED_YOUR_CLAIM');
    } else {
      return t('FOR_YOUR_SECURITY_WE_DELETED_YOUR_CLAIM');
    }
  };

  const redirectChoseClaim = () => {
    sessionStorage.removeItem('isRefreshFromDeleteScreen');
    sessionStorage.removeItem('hasSessionTimedOut');
    sessionStorage.removeItem('isTasklistClicked');
    if (journey === 'educationStart') {
      window.location.href = 'https://www.gov.uk/child-benefit-16-19';
    } else {
      navigate('/recently-claimed-child-benefit');
    }
  };
  const appName = getPath();
  const { feedbackURL, journeyFeedbackUrlMapping } = useHMRCExternalLinks();

  // Initialize Nuance config with custom hook
  const { config } = useNuanceConfig({ pageMarker: '38381354' });

  // clear chatbot session when leaving this page
  useClearChatBotSession();

  const getFeedbackUrl = () => {
    return `${feedbackURL}${appName && journeyFeedbackUrlMapping[appName] ? journeyFeedbackUrlMapping[appName] : 'ODXCHBTESTING'}`;
  };

  const surveyURL = getFeedbackUrl();

  useEffect(() => {
    sessionStorage.removeItem('assignmentID');
    sessionStorage.setItem('isRefreshFromDeleteScreen', 'true');
  }, []);

  return (
    <MainWrapper>
      <Heading className="govuk-heading-l" headingLevel={1}>
        {getDeletedClaimHeading()}
      </Heading>
      <Button onClick={redirectChoseClaim}>{journey === 'educationStart' ? t('START_REQUEST_AGAIN') : t('START_CLAIM_AGAIN')}</Button>
      <Heading className="govuk-heading-m" headingLevel={2}>{t('BEFORE_YOU_GO')}</Heading>
      <p className='govuk-body'>{t('YOUR_FEEDBACK_HELPS_US_MAKES_OUR_SERVICE_BETTER')}.</p>
      <p className='govuk-body'>
        <a href={surveyURL} className='govuk-link' target='_blank' rel='noopener noreferrer'>
          {t('TAKE_OUR_SURVEY')} {t('OPENS_IN_NEW_TAB')}
        </a>{' '}
        {t('TO_SHARE_YOUR_FEEDBACK_ON_THIS_SERVICE')}
      </p>
      {config?.serverConfig && config?.serverConfig?.nuanceEnabled && (
        <ChatBot
          config={() => nuanceConfig(config)}
          mdtpSessionID={mdtpSessionID}
          nuanceID={nonceID}
        />
      )}
    </MainWrapper>
  );
}
