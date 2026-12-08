import React, { useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../components/BaseComponents/Button/Button';
import MainWrapper from '../../components/BaseComponents/MainWrapper';
import AppContextEducation from './reuseables/AppContextEducation'; // TODO: Once this code exposed to common folder, we will remove this import from EducationStart
import setPageTitle from '../../components/helpers/setPageTitleHelpers';
import { scrollToTop, isOnOrAfterCutOffDate } from '../../components/helpers/utils';
import { getSdkConfig } from '@pega/auth/lib/sdk-auth-manager';
import { BackLink, Link, Heading } from 'hmrc-gds-react-components';

export default function StartClaim({
  handleStartCliam,
  setShowStartClaim,
  showStartClaim,
  setShowPortalPageDefault,
  setShowPortalBanner
}) {
  const { t } = useTranslation();
  useContext(AppContextEducation);
  const [youngPersonStudyTextCutoffDate, setYoungPersonStudyTextCutoffDate] = useState('');

  function goBack(e) {
    const sessionFlag = sessionStorage.getItem('isStartClaimPage');
    e.preventDefault();
    if (sessionFlag) {
      sessionStorage.removeItem('isStartClaimPage');
      sessionStorage.removeItem('isAnsSaved');
    }
    if (showStartClaim.status) {
      setShowPortalPageDefault(true);
      setShowPortalBanner(false);
    }
    setShowStartClaim({ status: false, fromDefaultPortal: false });
  }

  useEffect(() => {
    sessionStorage.setItem('isStartClaimPage', 'true');
    sessionStorage.setItem('isAnsSaved', 'true');
    (async () => {
      const sdkConfig = await getSdkConfig();
      setYoungPersonStudyTextCutoffDate(
        sdkConfig?.educationStartConfig?.youngPersonStudyTextCutoffDate
      );
    })();
  }, []);

  useEffect(() => {
    setPageTitle();
    scrollToTop();
  });
  const isSameOrAfterCutoffDate = isOnOrAfterCutOffDate(youngPersonStudyTextCutoffDate);

  return (
    <>
      {showStartClaim.status && (
        <BackLink
          text={t('BACK')}
          handleBackLink={goBack}
          key='StartPageBacklink'
        />
      )}
      <MainWrapper>
        <Heading className="govuk-heading-l" headingLevel={1}>{t('EDUCATION_START_H1')}</Heading>
        <p className='govuk-body'>{t('EDUCATION_START_P1')}</p>
        <ul className='govuk-list govuk-list--bullet govuk-!-margin-bottom-8'>
          <li>{t('ELIGIBILITY_1')}</li>
          <li>{t('ELIGIBILITY_2')}</li>
          <li>{t('ELIGIBILITY_3')}</li>
          <li>{isSameOrAfterCutoffDate ? t('ELIGIBILITY_5') : t('ELIGIBILITY_4')}</li>
          <li>      <Link
            href='https://www.gov.uk/child-benefit-16-19'
            className='govuk-link'
            opensInNewTab
          >
            {t('ELIGIBILITY_6')} {t('OPENS_IN_NEW_TAB')}
          </Link>
          </li>
        </ul>
        <p className='govuk-body'>{t('EDUCATION_START_P2')}</p>
        <ul className='govuk-list govuk-list--bullet govuk-!-margin-bottom-7'>
          <li>{t('CLAIM_ELIGIBILITY_1')}</li>
          <li>{t('CLAIM_ELIGIBILITY_2')}</li>
        </ul>
        <Heading className="govuk-heading-m" headingLevel={2}>{t('EDUCATION_START_H2')}</Heading>
        <p className='govuk-body'>{t('EDUCATION_START_P3')}</p>
        <ul className='govuk-list govuk-list--bullet'>
          <li>{t('COURCES_ELIGIBILITY_1')}</li>
          <li>{t('COURCES_ELIGIBILITY_2')}</li>
          <li>{t('COURCES_ELIGIBILITY_3')}</li>
        </ul>
        <hr className="govuk-section-break govuk-section-break--l"></hr>
        <Button
          id='continueToPortal'
          onClick={() => {
            sessionStorage.removeItem('isStartClaimPage');
            sessionStorage.removeItem('isAnsSaved');
            handleStartCliam();
          }}
          data-prevent-double-click='true'
        >
          {t('CONTINUE')}
        </Button>
      </MainWrapper>
    </>
  );
}
