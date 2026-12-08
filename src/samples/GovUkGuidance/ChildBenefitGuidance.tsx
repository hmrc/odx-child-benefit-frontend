import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import PageLayout from '../../components/AppComponents/PageLayout';
import useAppLanguageToggle from '../../components/helpers/hooks/useAppLanguageToggle';
import { ChatBot } from 'hmrc-odx-features-and-functions';
import { mdtpSessionID, nonceID } from './../../components/helpers/constants';
import { nuanceConfig } from './../../components/helpers/utils';
import useNuanceConfig from '../../components/helpers/hooks/useNuanceConfig';
import useClearChatBotSession from '../../components/helpers/hooks/useChatBotSession';
import { InsetText, Heading } from 'hmrc-gds-react-components';

export default function ChildBenefitGuidance() {
  const { t } = useTranslation();
  useAppLanguageToggle();

  // Initialize Nuance config with custom hook
  const { config } = useNuanceConfig({ pageMarker: '38381794' });

  // clear chatbot session when leaving this page
  useClearChatBotSession();

  useEffect(() => {
    if (config) {
      nuanceConfig(config);
    }
  }, [config]);

  return (
    <>
      <PageLayout appname={t('CLAIM_CHILD_BENEFIT')} serviceLink='ua' >
          <main className='govuk-main-wrapper' id='main-content' role='main'>
            <Heading className="govuk-heading-xl" headingLevel={1}>{t('CHB_HOMEPAGE_HEADING')}</Heading>
            <div className='govuk-!-margin-bottom-6'>
              <Heading className="govuk-heading-l" headingLevel={2}>{t('MAKE_A_CLAIM')}</Heading>
            </div>
            <div className='govuk-!-margin-bottom-0'>
              <p className='govuk-body'>{t('GUIDANCE_48_HOURS')}</p>

              <p className='govuk-body'>{t('GUIDANCE_BACKDATED_3_MONTHS')}</p>

              <InsetText>
                <p className='govuk-body'>
                  {t('GUIDANCE_CLAIM_OVER_16')}{' '}
                  <a className='govuk-link' href='https://www.gov.uk/child-benefit/eligibility'>
                    {t('GUIDANCE_CHECK_ELIGIBLE_LINK')}
                  </a>
                </p>
              </InsetText>

              <Heading className="govuk-heading-l" id='deciding-who-should-claim' headingLevel={2}>{t('GUIDANCE_WHO_SHOULD_CLAIM_HEADING')}
              </Heading>

              <p className='govuk-body'>{t('GUIDANCE_ONLY_ONE_PARENT')}</p>

              <p className='govuk-body'>{t('GUIDANCE_NI_CREDITS')}</p>

              <p className='govuk-body'>
                {t('GUIDANCE_CLAIM_DIFF_CHILDREN')}{' '}
                <a className='govuk-link' href='https://www.gov.uk/child-benefit/what-youll-get'>
                  {t('GUIDANCE_HIGHER_RATE_LINK')}
                </a>{' '}
                {t('GUIDANCE_PAYBACK')}
              </p>

              <Heading className="govuk-heading-l" id='before-you-start' headingLevel={2}>{t('BEFORE_YOU_START')}</Heading>

              <p className='govuk-body'>{t('GUIDANCE_YOU_NEED')}:</p>

              <ul className='govuk-list govuk-list--bullet govuk-list--space'>
                <li>{t('GUIDANCE_CERTIFICATES')}</li>
                <li>{t('GUIDANCE_BANK_DETAILS')}</li>
                <li>{t('GUIDANCE_YOUR_NI')}</li>
                <li>{t('GUIDANCE_PARTNERS_NI')}</li>
              </ul>

              <p className='govuk-body'>
                {t('YOU_CAN')}{' '}
                <a
                  className='govuk-link'
                  href='https://www.gov.uk/order-copy-birth-death-marriage-certificate'
                >
                  {t('GUIDANCE_ORDER_CERT_LINK')}
                </a>{' '}
                {t('GUIDANCE_IF_LOST')}
              </p>

              <Heading headingLevel={3} className="govuk-heading-m" id='if-your-childs-birth-was-registered-outside-the-uk'>
                {t('GUIDANCE_REGISTERED_OUTSIDE_UK')}
              </Heading>

              <p className='govuk-body'>{t('GUIDANCE_YOU_WILL_NEED')}:</p>

              <ul className='govuk-list govuk-list--bullet govuk-list--space'>
                <li>{t('GUIDANCE_ORIGINAL_CERT')}</li>
                <li>{t('GUIDANCE_CHILD_PASSPORT')}</li>
              </ul>

              <div role='note' aria-label='Information' className='application-notice info-notice'>
                <p className='govuk-body'>{t('GUIDANCE_E_VISA')}</p>
              </div>

              <p className='govuk-body'>{t('GUIDANCE_RETURNED_FOUR_WEEKS')}</p>

              <p className='govuk-body'>{t('GUIDANCE_SEND_WHEN_ARRIVED')}</p>

              <a
                href='./'
                role='button'
                draggable='false'
                className='govuk-button govuk-button--start govuk-link'
                data-module='govuk-button'
              >
                {t('START_NOW')}
                <svg
                  className='govuk-button__start-icon'
                  xmlns='http://www.w3.org/2000/svg'
                  width='17.5'
                  height='19'
                  viewBox='0 0 33 40'
                  aria-hidden='true'
                  focusable='false'
                >
                  <path fill='currentColor' d='M0 0h13l20 20-20 20H0l20-20z' />
                </svg>
              </a>

              <p className='govuk-body'>
                {t('GUIDANCE_FIND_OUT_MORE')}{' '}
                <a className='govuk-link' href='https://www.gov.uk/child-benefit/how-to-claim'>
                  {t('GUIDANCE_HOW_IT_WORKS_LINK')}
                </a>
              </p>
            </div>
            {config?.serverConfig && config?.serverConfig?.nuanceEnabled && (
              <ChatBot
                config={() => nuanceConfig(config)}
                mdtpSessionID={mdtpSessionID}
                nuanceID={nonceID}
              />
            )}
          </main>
      </PageLayout>
    </>
  );
}
