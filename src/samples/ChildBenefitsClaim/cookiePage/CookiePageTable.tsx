import React from 'react';
import { useTranslation } from 'react-i18next';
import { Table } from 'hmrc-gds-react-components';
import ScrollableTableRegion from '../../../components/helpers/ScrollableTableRegion';

export default function CookiePageTable() {
  const { t } = useTranslation();

  return (
    <ScrollableTableRegion>
      <Table
        caption={t('ESSENTIAL_COOKIES_CAPTION')}
        captionClasses='govuk-table__caption--s'
        columns={[
          {
            headText: t('COOKIE_NAME')
          },
          {
            headText: t('COOKIE_PURPOSE')
          },
          {
            headText: t('COOKIE_EXPIRES')
          }
        ]}
        rows={[
          [
            {
              content: 'Deviceid'
            },
            {
              content: t('COOKIE_PEGAODXDI_DESCRIPTION')
            },
            {
              content: t('400_DAYS')
            }
          ],
          [
            {
              content: 'PEGAODXEI'
            },
            {
              content: t('COOKIE_PEGAODXEI_DESCRIPTION')
            },
            {
              content: t('400_DAYS')
            }
          ],
          [
            {
              content: 'PEGA-SESSION-COOKIE'
            },
            {
              content: t('PEGA_SESSION_COOKIE_DESCRIPTION')
            },
            {
              content: t('ONE_HOUR')
            }
          ],
          [
            {
              content: 'PEGA-SESSION-COOKIE-CORS'
            },
            {
              content: t('PEGA_SESSION_COOKIE_CORS_DESCRIPTION')
            },
            {
              content: t('ONE_HOUR')
            }
          ],
          [
            {
              content: 'JSESSIONID'
            },
            {
              content: t('COOKIE_JSESSIONID_DESCRIPTION')
            },
            {
              content: t('SESSION')
            }
          ],
          [
            {
              content: 'AKA_A2'
            },
            {
              content: t('COOKIE_AKA_A2_DESCRIPTION')
            },
            {
              content: t('ONE_HOUR')
            }
          ],

          [
            {
              content: 'RT'
            },
            {
              content: t('COOKIE_RT_DESCRIPTION')
            },
            {
              content: t('SEVEN_DAYS')
            }
          ],
          [
            {
              content: 'ApplicationPath'
            },
            {
              content: t('COOKIE_SIGNOUT')
            },
            {
              content: t('ONE_HOUR')
            }
          ],
          [
            {
              content: 'optimizelyEndUserId'
            },
            {
              content: t('COOKIE_OPTIMIZELY_DESCRIPTION')
            },
            {
              content: t('180_DAYS')
            }
          ]
        ]}
      />
    </ScrollableTableRegion>
  );
}
