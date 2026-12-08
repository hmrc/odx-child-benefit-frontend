import React from 'react';
import useHMRCExternalLinks from '../../helpers/hooks/HMRCExternalLinks';
import { useTranslation } from 'react-i18next';

export default function MainWrapper({ children, showPageNotWorkingLink = true, main = true }) {
  const { t } = useTranslation();
  const { hmrcURL } = useHMRCExternalLinks();

  const Wrapper = main ? 'main' : 'div';
  const pageNotWorkingUrl = `${hmrcURL}contact/report-technical-problem?newTab=true&service=ChB&referrerUrl=${window.location}`;

  return (
    <Wrapper className='govuk-main-wrapper govuk-main-wrapper--l'
      id={main ? 'main-content' : undefined}
      {...(main ? { role: 'main' } : {})}>
      <div className='govuk-grid-row'>
        <div className='govuk-grid-column-two-thirds'>
          {children}
          {showPageNotWorkingLink && (
            <p className='govuk-body'>
              <a
                className='govuk-link hmrc-report-technical-issue '
                rel='noreferrer noopener'
                target='_blank'
                data-tracking-type='pageNotWorking'
                href={pageNotWorkingUrl}
              >
                {t('PAGE_NOT_WORKING_PROPERLY')} {t('OPENS_IN_NEW_TAB')}
              </a>
            </p>
          )}
        </div>
      </div>
    </Wrapper>
  );
}
