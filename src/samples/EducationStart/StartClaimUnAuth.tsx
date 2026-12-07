import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Button from '../../components/BaseComponents/Button/Button';
import MainWrapper from '../../components/BaseComponents/MainWrapper';
import { Link, InsetText, Heading } from 'hmrc-gds-react-components';
import PageLayout from '../../components/AppComponents/PageLayout';
import setPageTitle, { registerServiceName } from '../../components/helpers/setPageTitleHelpers';
import AppContextEducation from '../EducationStart/reuseables/AppContextEducation';
import { edStartJourney, claimParameter } from '../../components/helpers/constants';

export default function StartClaimUnAuth() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const appName = t('ED_START_UA_EXTEND_CHILD_BENEFIT');

  registerServiceName('EDUCATION_START');
  useEffect(() => {
    setPageTitle();
  }, [appName]);


  function goBack(e) {
    e.preventDefault();
    navigate(-1);
  }

  return (
    <AppContextEducation.Provider
      value={{
        appBacklinkProps: {},
        serviceParam: claimParameter,
        serviceName: edStartJourney,
        appNameHeader: edStartJourney
      }}
    >
      <PageLayout appname={appName} appNameClick={() => { navigate(0); }} serviceLink="/education/start/ua" handleBackClick={goBack}
        key='StartPageBacklink'
        backLink
      >
        <MainWrapper>
          <Heading className="govuk-heading-l" headingLevel={1}>{t('EDUCATION_START_H1')}</Heading>
          <p className='govuk-body'>{t('EDUCATION_START_UA_P1')}</p>
          <p className='govuk-body'>{t('EDUCATION_START_UA_P2')}</p>
          <ul className='govuk-list govuk-list--bullet govuk-!-margin-bottom-8'>
            <li>{t('ELIGIBILITY_1')}</li>
            <li>{t('ELIGIBILITY_2')}</li>
            <li>{t('ELIGIBILITY_3')}</li>
            <li>{t('ELIGIBILITY_5')}</li>
            <li><Link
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
          <InsetText> {t('EDUCATION_START_UA_INSET_TEXT')}</InsetText>
          <hr className="govuk-section-break govuk-section-break--l"></hr>
          <Button
            id='continueToPortal'
            onClick={() => {
              navigate('/education/start/ua');
            }}
            data-prevent-double-click='true'
          >
            {t('CONTINUE')}
          </Button>
        </MainWrapper>
      </PageLayout>
    </AppContextEducation.Provider>
  );
}
