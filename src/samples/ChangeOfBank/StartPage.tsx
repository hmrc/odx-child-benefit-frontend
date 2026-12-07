import React, { useEffect } from 'react';
import Button from '../../components/BaseComponents/Button/Button';
import MainWrapper from '../../components/BaseComponents/MainWrapper';
import { useTranslation } from 'react-i18next';
import { Link, WarningText, Heading } from 'hmrc-gds-react-components';
import setPageTitle from '../../components/helpers/setPageTitleHelpers';

export default function StartPage(props) {
  const { handleStartCOB } = props;
  const { t } = useTranslation();
  const landingPageHeading = t('COB_PAGE_HEADING');

  useEffect(() => {
    setPageTitle();
  }, [landingPageHeading]);

  return (
    <MainWrapper>
      <Heading className='govuk-heading-xl' headingLevel={1}>{landingPageHeading}</Heading>
      <WarningText iconFallbackText={t('GDS_INFO_WARNING')}>
        {t('COB_PAGE_WARNING')}
      </WarningText>
      <p className='govuk-body'>{t('COB_PAGE_P1')}</p>
      <p className='govuk-body'>
        {t('COB_PAGE_P2')}
        <Link href='https://www.gov.uk/child-benefit/how-to-claim'>
          {t('COB_PAGE_MAKE_A_CLAIM')}
        </Link>

        .
      </p>
      <p className='govuk-body'>{t('COB_PAGE_P3')}</p>

      <Button
        id='continueToPortal'
        onClick={handleStartCOB}
        variant='start'
        data-prevent-double-click='true'
      >
        {t('START_NOW')}
      </Button>
    </MainWrapper>
  );
}
