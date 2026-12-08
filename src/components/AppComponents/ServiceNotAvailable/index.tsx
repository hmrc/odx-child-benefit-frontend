import { useTranslation } from 'react-i18next';
import { Heading } from 'hmrc-gds-react-components';
import MainWrapper from '../../BaseComponents/MainWrapper';

export default function ServiceNotAvailable(props) {
  const { returnToPortalPage } = props;

  const { t } = useTranslation();
  return (
    <MainWrapper>
      <Heading className="govuk-heading-l" headingLevel={1}>{t('SERVICE_NOT_AVAILABLE')}</Heading>
      <p className='govuk-body'>{t('COME_BACK_LATER')}</p>
      <a href='#' className='govuk-link ' onClick={returnToPortalPage}>
        {t('RETURN_TO_THE_HOMEPAGE')}
      </a>
      <br />
      <br />
    </MainWrapper>
  );
}
