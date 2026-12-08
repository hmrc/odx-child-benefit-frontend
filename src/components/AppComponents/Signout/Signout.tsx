import React, { useState, useEffect } from 'react';
import PageLayout from '../PageLayout';
import useHMRCExternalLinks from '../../helpers/hooks/HMRCExternalLinks';
import { useTranslation } from 'react-i18next';
import { getCookie } from '../../../components/helpers/cookie';
import { useNavigate } from 'react-router-dom';
import setPageTitle, { registerServiceName } from '../../helpers/setPageTitleHelpers';
import { appNameMapping } from '../../helpers/constants';
import { Heading, SignoutComponent } from 'hmrc-gds-react-components';
import MainWrapper from '../../BaseComponents/MainWrapper';

const Signout = () => {
  const [isAnsSaved, setIsAnsSaved] = useState<string | null>(null);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const appName = getCookie('ApplicationPath');
  const { feedbackURL, journeyFeedbackUrlMapping } = useHMRCExternalLinks();
  const getFeedbackUrl = () => {
    return `${feedbackURL}${appName && journeyFeedbackUrlMapping[appName] ? journeyFeedbackUrlMapping[appName] : 'ODXCHBTESTING'}`;
  };
  const title = appName && appNameMapping[appName] ? appNameMapping[appName] : 'CHB_HOMEPAGE_HEADING';
  const surveyURL = getFeedbackUrl();

  const signedinHandler = () => {
    sessionStorage.removeItem('isAnsSaved');
    navigate(-1);
  };

  useEffect(() => {
    if (appName && appNameMapping[appName]) {
      registerServiceName(appNameMapping[appName]);
    } else {
      registerServiceName('CHB_HOMEPAGE_HEADING');
    }
    setPageTitle();
  }, [t]);

  useEffect(() => {
    setIsAnsSaved(sessionStorage.getItem('isAnsSaved'));
  }, [t]);

  const getServiceLink = (path?: string): string => {
    if (!path || path === '/') {
      return window.location.pathname.replace(/[^/]+$/, '') || '/';
    }
    return path.substring(1);
  };

  return (
    <>
      <PageLayout appname={t(title)} serviceLink={getServiceLink(appName)}>
        <MainWrapper>
          <SignoutComponent
            heading={t('FOR_YOUR_SECURITY') + ', ' + t('WE_SIGNED_YOU_OUT')}
            buttonText={t('SIGN_IN')}
            signOutText={isAnsSaved && t('WE_SAVED_YOUR_ANSWERS')}
            signInHandler={signedinHandler}
            extraContent={<>
              {appName === '/' && (
                <>
                  <Heading className="govuk-heading-m" headingLevel={2}>{t('BEFORE_YOU_GO')}</Heading>
                  <p className='govuk-body'>{t('CONFIRMATION_YOUR_FEEDBACK')}</p>
                  <p className='govuk-body'>
                    <a className='govuk-link' href={surveyURL} rel='noreferrer noopener' target='_blank'>
                      {t('TAKE_OUR_SURVEY')} {t('OPENS_IN_NEW_TAB')}
                    </a>{' '}
                    {t('TO_SHARE_YOUR_FEEDBACK_ON_THIS_SERVICE')}
                  </p>
                </>
              )}
            </>
            }
          />
        </MainWrapper>
      </PageLayout>
    </>
  );
};
export default Signout;
