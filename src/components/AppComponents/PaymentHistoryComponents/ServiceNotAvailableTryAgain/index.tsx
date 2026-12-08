import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import MainWrapper from '../../../BaseComponents/MainWrapper';
import setPageTitle from '../../../helpers/setPageTitleHelpers';
import { chbEdStartServiceUnavailability } from '../../../helpers/constants';
import { isEdStartUnauthPath, isEdStartAuthPath } from '../../../helpers/utils';
import { Heading } from 'hmrc-gds-react-components';

export default function ServiceNotAvailableTryAgain() {
  const { t } = useTranslation();
  const isEdStartUnauthAndAuth = isEdStartUnauthPath() || isEdStartAuthPath();

  useEffect(() => {
    setPageTitle();
  }, []);

  const EDSTART = (
    <p className='govuk-body'>
      {t('SERVICE_NOT_AVAILABLE_ED_START')}
      <a className="govuk-link" target="_blank" rel="noopener noreferrer" href={chbEdStartServiceUnavailability}>
        {t('SERVICE_NOT_AVAILABLE_ED_START_LINK_TEXT')}
      </a>
      {t('SERVICE_NOT_AVAILABLE_ED_START_LINK_TEXT_PART')}
    </p>
  );

  return (
    <MainWrapper main={false} showPageNotWorkingLink={isEdStartUnauthAndAuth}>
      <Heading className="govuk-heading-l" headingLevel={1}>{t('SERVICE_NOT_AVAILABLE')}</Heading>
      <p className='govuk-body'>{t('TRY_AGAIN_LATER')}</p>
      <p className='govuk-body'>{t('YOU_WILL_NEED_TO_START_AGAIN')}</p>
      {isEdStartUnauthAndAuth && EDSTART}
    </MainWrapper>
  );
}
