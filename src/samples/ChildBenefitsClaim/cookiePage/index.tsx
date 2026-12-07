import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import PageLayout from '../../../components/AppComponents/PageLayout';
import CookiePageTable from './CookiePageTable';
import { scrollToTop } from '../../../components/helpers/utils';
import MainWrapper from '../../../components/BaseComponents/MainWrapper';
import { useLocation } from 'react-router-dom';
import setPageTitle, { registerServiceName } from '../../../components/helpers/setPageTitleHelpers';
import { Heading } from 'hmrc-gds-react-components';

const FIND_OUT_MORE_URL = 'https://www.tax.service.gov.uk/help/cookie-details';

export default function CookiePage() {
  const { t } = useTranslation();
  const location = useLocation();
  scrollToTop();

  const searchParams = new URLSearchParams(location.search);
  const appNameHeader = searchParams.get('appname');
  const serviceNamePageTitle = searchParams.get('serviceNamePageTitle');
  const lang = sessionStorage.getItem('rsdk_locale')?.substring(0, 2) || 'en';

  registerServiceName(serviceNamePageTitle);

  useEffect(() => {
    setPageTitle();
  }, [lang, t]);

  return (
    <>
      <PageLayout appname={t(appNameHeader)}>
        <MainWrapper>
          <Heading className="govuk-heading-l" headingLevel={1}>{t('COOKIES')}</Heading>
          <p className='govuk-body'>{t('COOKIES_PAGE_P1')}</p>
          <p className='govuk-body'>{t('COOKIES_PAGE_P2')}</p>
          <Heading className="govuk-heading-m" headingLevel={2}>{t('ESSENTIAL_COOKIES')}</Heading>
          <p className='govuk-body'>{t('ESSENTIAL_COOKIES_P1')}</p>
          <CookiePageTable />
          <p className='govuk-body'>
            <a href={FIND_OUT_MORE_URL} className='govuk-link govuk-link--no-visited-state'>
              {t('COOKIE_FIND_OUT_MORE')}
            </a>
          </p>
        </MainWrapper>
      </PageLayout>
    </>
  );
}
