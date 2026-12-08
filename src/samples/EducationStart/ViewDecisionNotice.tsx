import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../components/BaseComponents/Button/Button';
import MainWrapper from '../../components/BaseComponents/MainWrapper';
import { BackLink, InsetText, Link, Heading } from 'hmrc-gds-react-components';
import { DecisionNoticeType } from './EducationStartType';
import useDateTimeFormatter from '../../components/helpers/hooks/useDateTimeFormatter';
import setPageTitle from '../../components/helpers/setPageTitleHelpers';
import { scrollToTop } from '../../components/helpers/utils';

export default function ViewDecisionNotice({
  setShowDecisionNotice,
  decisionNoticeDetails
}: {
  setShowDecisionNotice?: (decisionNotice: DecisionNoticeType) => void;
  decisionNoticeDetails: DecisionNoticeType;
}) {
  const { childName, extensionDate } = decisionNoticeDetails;
  const { t } = useTranslation();
  const { formatDate } = useDateTimeFormatter();

  function goBack(e: React.MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    setShowDecisionNotice({
      showPage: false,
      extensionDate: null,
      childName: ''
    });
  }

  function handlePrint() {
    window.print();
  }

  useEffect(() => {
    setPageTitle();
    scrollToTop();
  }, []);

  return (
    <>
      <div className="print-hidden">
        <BackLink
          text={t('BACK')}
          handleBackLink={goBack}
          key='PrintPageBacklink'
        />
      </div>
      <MainWrapper showPageNotWorkingLink={false}>
        <Heading className="govuk-heading-xl" headingLevel={1}>{t('CHILD_BENEFIT_DECISION_NOTICE')}</Heading>
        <InsetText>
          {' '}
          <p className='govuk-body'>
            {t('YOUR_ENTITLEMENT_TO_BENEFIT')}
            <strong> {childName} </strong>
            {t('HAS_BEEN_EXTENDED')}
            <strong> {formatDate(extensionDate)}</strong>.
          </p>
        </InsetText>
        <p className='govuk-body'>{t('CHILD_BENEFIT_ENDS_AT_20')}</p>
        <Heading className="govuk-heading-m" headingLevel={2}>{t('ASKING_DECISION_AGAIN')}</Heading>
        <p className='govuk-body'>
          {t('REVIEW_DECISION_PRE')} {t('YOU_MUST')}{' '}
          <Link
            opensInNewTab
            href='https://www.gov.uk/find-hmrc-contacts/child-benefit-general-enquiries/'
          >
            {t('CONTACT_US')} {t('OPENS_IN_NEW_TAB')}
          </Link>{' '}
          {t('REVIEW_DECISION_POST')}
        </p>
        <Button
          aria-label={t('PRINT_THIS_PAGE')}
          onClick={handlePrint}
          attributes={{ className: 'print-hidden' }}
        >
          {t('PRINT_THIS_PAGE')}
        </Button>
      </MainWrapper>
    </>
  );
}
