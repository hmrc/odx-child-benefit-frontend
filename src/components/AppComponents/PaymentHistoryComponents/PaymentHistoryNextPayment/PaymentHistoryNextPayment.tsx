import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import setPageTitle from '../../../helpers/setPageTitleHelpers';
import { Heading } from 'hmrc-gds-react-components';

interface PaymentHistoryNextPaymentProps {
  paymentAvailable: boolean;
}

const PaymentHistoryNextPayment: React.FC<PaymentHistoryNextPaymentProps> = ({
  paymentAvailable
}) => {
  const { t } = useTranslation();

  useEffect(() => {
    setPageTitle();
  }, []);

  return (
    <>
      {paymentAvailable ? (
        <div data-test-id='next-payment-info-div'>
          <Heading className="govuk-heading-m" headingLevel={2}>{t('PAYMENT_HISTORY_NEXT_PAYMENT_TITLE')}</Heading>
          <p className='govuk-body'>{t('PAYMENT_HISTORY_NEXT_PAYMENT_P1')}</p>
          <p className='govuk-body'>
            {t('PAYMENT_HISTORY_NEXT_PAYMENT_P2')}
            <a
              className='govuk-link'
              href='https://www.gov.uk/child-benefit-payment-dates/bank-holidays'
            >
              {t('PAYMENT_HISTORY_BANK_HOLIDAY_LINK')}
            </a>
            .
          </p>
          <p className='govuk-body'>{t('PAYMENT_HISTORY_NEXT_PAYMENT_P3')}</p>
        </div>
      ) : (
        <div data-test-id='next-payment-no-history-div'>
          <p className='govuk-body'>{t('PAYMENT_HISTORY_AWARD_NO_PAYMENT')}</p>
        </div>
      )}
    </>
  );
};

export default PaymentHistoryNextPayment;
