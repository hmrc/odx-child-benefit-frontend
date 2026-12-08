import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import MainWrapper from '../../components/BaseComponents/MainWrapper';
import Button from '../../components/BaseComponents/Button/Button';
import setPageTitle from '../../components/helpers/setPageTitleHelpers';
import { WarningText, Heading } from 'hmrc-gds-react-components';

export default function LandingPage({ onProceedHandler }) {
  const { t } = useTranslation();

  const landingPageHeading = t('HICBC_LANDINGPAGE_HEADING');

  useEffect(() => {
    setPageTitle();
  }, [landingPageHeading]);

  return (
    <MainWrapper>
      <Heading className="govuk-heading-l" headingLevel={1}>{landingPageHeading}</Heading>
      <WarningText iconFallbackText={t('WARNING')}>
        {t('HICBC_LANDINGPAGE_WARNING_CAN_ONLY_BE_COMPLETED_BY_CLAIMANT')}
      </WarningText>
      <p className='govuk-body'> {t('HICBC_LANDINGPAGE_P1')}</p>
      <p className='govuk-body'> {t('HICBC_LANDINGPAGE_P2')}</p>
      <ul className='govuk-list govuk-list--bullet'>
        <li>{t('HICBC_LANDINGPAGE_LISTITEM_BE_CHB_CLAIMANT')}</li>
        <li>
          {t('HICBC_LANDINGPAGE_LISTITEM_STILL_ELIGIBLE')}{' '}
          <a
            className='govuk-link'
            href='https://www.gov.uk/child-benefit/eligibility'
            target='_blank'
            rel='noreferrer noopener'
          >
            {t('HICBC_LANDINGPAGE_LISTITEM_STILL_ELIGIBLE_LINK_TEXT')} {t('OPENS_IN_NEW_TAB')}
          </a>
        </li>
        <li>{t('HICBC_LANDINGPAGE_LISTITEM_OPT_IN_WITHIN_3_MONTHS')}</li>
        <li>{t('HICBC_LANDINGPAGE_LISTITEM_HAVE_PAYMENT_DETAILS_AVAILABLE')}</li>
      </ul>
      <Button id='startNow' onClick={onProceedHandler} variant='start'>
        {t('START_NOW')}
      </Button>
      <br />
    </MainWrapper>
  );
}
