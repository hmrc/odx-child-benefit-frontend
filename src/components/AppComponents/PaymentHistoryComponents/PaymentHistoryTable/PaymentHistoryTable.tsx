import React, { useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import 'dayjs/locale/cy';
import dayjs from 'dayjs';
import PaymentHistoryListData from '../../../interfaces/PaymentHistoryListData';
import { Table, Heading } from 'hmrc-gds-react-components';
import ScrollableTableRegion from '../../../helpers/ScrollableTableRegion';

interface PaymentHistoryTableProps {
  paymentList: PaymentHistoryListData[];
}

const PaymentHistoryTable: React.FC<PaymentHistoryTableProps> = ({ paymentList }) => {
  const { t, i18n } = useTranslation();

  useEffect(() => {
    const langCode = i18n?.language?.toLowerCase()?.startsWith('cy') ? 'cy' : 'en';
    dayjs.locale(langCode);
  }, [i18n?.language]);

  const langSubscribedRef = useRef(false);

  useEffect(() => {
    const doSubscribe = () => {
      if (langSubscribedRef.current) return;
      if (typeof PCore !== 'undefined' && PCore.getPubSubUtils) {
        PCore.getPubSubUtils().subscribe(
          'languageToggleTriggered',
          ({ language }) => {
            dayjs.locale(language === 'cy' ? 'cy' : 'en');
          },
          'ProofOfEntitlement'
        );
        langSubscribedRef.current = true;
      }
    };

    doSubscribe();

    const onSdkReady = () => {
      doSubscribe();
      document.removeEventListener('SdkConstellationReady', onSdkReady);
    };

    if (!langSubscribedRef.current) {
      document.addEventListener('SdkConstellationReady', onSdkReady);
    }

    return () => {
      if (langSubscribedRef.current && typeof PCore !== 'undefined' && PCore.getPubSubUtils) {
        PCore.getPubSubUtils().unsubscribe('languageToggleTriggered', 'ProofOfEntitlement');
      }
      document.removeEventListener('SdkConstellationReady', onSdkReady);
    };
  }, []);

  function formatPaymentDate(date: string): string {
    return dayjs(date).format('D MMMM YYYY');
  }

  function formatPaymentAmount(amount: number): string {
    return amount.toLocaleString('en-GB', { style: 'currency', currency: 'GBP' });
  }

  return (
    <div data-test-id='payment-history-table'>
      <Heading className="govuk-heading-m" headingLevel={2}>{t('PAYMENT_HISTORY_RECENT_PAYMENTS')}</Heading>
      <ScrollableTableRegion>
      <Table
        caption={t('PAYMENT_HISTORY_MOST_RECENT_PAYMENTS')}
        captionClasses='govuk-table__caption--s'
        columns={[
          {
            headText: t('DATE')
          },
          {
            headText: t('POE_LABEL_AMOUNT')
          }
        ]}
        rows={paymentList.slice(0, 5).map(paymentData => [
          {
            content: formatPaymentDate(paymentData.ExpectedCreditingDate),
            isHeader: true
          },
          {
            content: formatPaymentAmount(paymentData.Amount)
          }
        ])}
      />
      </ScrollableTableRegion>
    </div>
  );
};

export default PaymentHistoryTable;
