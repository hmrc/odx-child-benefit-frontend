import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import MainWrapper from '../../BaseComponents/MainWrapper';
import setPageTitle from '../../helpers/setPageTitleHelpers';
import { isEdStartUnauthPath, isEdStartAuthPath } from '../../helpers/utils';
import { chbEdStartUrl, chbEdStartServiceUnavailability, chbUrl } from '../../helpers/constants';
import { Heading } from 'hmrc-gds-react-components';

export default function ShutterServicePage() {
  const { t } = useTranslation();
  const lang = sessionStorage.getItem('rsdk_locale')?.substring(0, 2) || 'en';
  const isEdStartUnauthAndAuth = isEdStartUnauthPath() || isEdStartAuthPath();

  const EDSTART = (
    <>
      <p className="govuk-body">{t('SHUTTER_SERVICE_IN_THE_MEANTIME_MESSAGE')}</p>
      <ul className="govuk-list govuk-list--bullet">
        <li>
          {t('SHUTTER_SERVICE_EDSTART_CHECK')}
          <a className="govuk-link" target="_blank" rel="noopener noreferrer" href={chbEdStartServiceUnavailability}>
            {t('SHUTTER_SERVICE_EDSTART_BULLET_1')}
          </a>
          {t('SHUTTER_SERVICE_EDSTART_BULLET_1_REST_PART')}
        </li>
        <li>
          {t('SHUTTER_SERVICE_EDSTART_BULLET_2')}
          <a className="govuk-link" href={chbEdStartUrl} target="_blank">
            {t('SHUTTER_SERVICE_EDSTART_BULLET_2_LINK')}
          </a>
        </li>
      </ul>

    </>
  );

  useEffect(() => {
    setPageTitle();
  }, [lang]);

  return (
    <MainWrapper showPageNotWorkingLink={isEdStartUnauthAndAuth}>
      <Heading className="govuk-heading-l" headingLevel={1}>{t('SHUTTER_SERVICE_UNAVAILABLE')}</Heading>
      <p className='govuk-body'>{t('SHUTTER_USE_SERVICE_LATER_MESSAGE')}</p>
      {isEdStartUnauthAndAuth ? EDSTART :
        <p className='govuk-body'>
          {t('SHUTTER_ERROR_RETURN_TO')}{' '}
          <a className='govuk-link' href={chbUrl}>
            {t('SHUTTER_ERROR_RETURN_LINK')}
          </a>
          .
        </p>
      }
    </MainWrapper >
  );
}
