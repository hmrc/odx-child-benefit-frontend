import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import setPageTitle from '../../components/helpers/setPageTitleHelpers';
import { NotificationBanner, NotificationBannerTypes, Heading } from 'hmrc-gds-react-components';
import ExistingInprogressClaimsContent from './ExistingInprogressClaimsContent';
import ExistingSubmittedClaimsContent from './ExistingSubmittedClaimsContent';
import NewClaimContent from './NewClaimContent';
import { SdkConfig, mdtpSessionID, nonceID } from './../../components/helpers/constants';
import { ChatBot } from 'hmrc-odx-features-and-functions';
import { getSdkConfig } from '@pega/auth/lib/sdk-auth-manager';
import MainWrapper from '../../components/BaseComponents/MainWrapper';
import {
  waitForInq,
  nuanceConfig
} from '../../components/helpers/utils';
import i18n from 'i18next';


interface PageMarkerResponse {
  PageMarker?: string;
}

export default function UserPortal(props) {
  const {
    beginClaim,
    children,
    showPortalBanner,
    beginNewClaimButtonForSubmittedClaims,
    beginNewClaimButtonForInProgressClaims,
  } = props;

  const { t } = useTranslation();

  const [config, setConfig] = useState<SdkConfig | null>(null);

  useEffect(() => {
    setPageTitle();
    sessionStorage.setItem('isTasklistScreen', 'false');
  }, []);

  function hideShowBeginNewClaim() {
    if (beginNewClaimButtonForSubmittedClaims && beginNewClaimButtonForInProgressClaims) {
      return (
        <>
          <ExistingSubmittedClaimsContent />

          <ExistingInprogressClaimsContent />
        </>
      );
    } else if (beginNewClaimButtonForSubmittedClaims) {
      return <ExistingSubmittedClaimsContent />;
    } else if (beginNewClaimButtonForInProgressClaims) {
      return <ExistingInprogressClaimsContent />;
    } else {
      return <NewClaimContent beginClaim={beginClaim} />;
    }
  }

  useEffect(() => {
    getSdkConfig().then(sdkConfig => {
      setConfig(sdkConfig);
    });
  }, []);


  useEffect(() => {
    const englishHeader = i18n.getFixedT('en')('YOUR_CLAIM_APPLICATIONS');
    getSdkConfig().then(() => {
      PCore.getDataPageUtils()
        .getPageDataAsync('D_PageMarker', PCore.getConstants().APP.APP, {
          PageHeader: englishHeader
        })
        .then(resp => {
          const typedResp = resp as PageMarkerResponse;
          if (typedResp.PageMarker) {
            waitForInq(typedResp.PageMarker);
          }
        })
        .finally(() => { });
    },);
  }, [i18n.isInitialized]);

  useEffect(() => {
    if (config) {
      nuanceConfig(config);
    }
  }, [config]);


  return (
    <MainWrapper>
      {showPortalBanner && (
        <NotificationBanner header={t('NOTIFICATION_BANNER_HEADER')} type={NotificationBannerTypes.neutral}>
          {t('PORTAL_NOTIFICATION_BANNER_CONTENT')}
        </NotificationBanner>
      )}

      <Heading className="govuk-heading-xl" headingLevel={1}>{t('YOUR_CLAIM_APPLICATIONS')}</Heading>

      <div className='govuk-grid-row'>
        <div className='govuk-grid-column-full govuk-prototype-kit-common-templates-mainstream-guide-body'>
          <p className='govuk-body'>{t('THIS_PAGE_SHOWS')}</p>
          <ul className='govuk-list govuk-list--bullet'>
            <li>
              <span className='govuk-body'>{t('CLAIMS_THAT_ARE_IN_PROGRESS')}</span>
            </li>
            <li>
              <span className='govuk-body'>{t('CLAIMS_THAT_ARE_SUBMITTED')}</span>
            </li>
          </ul>
          <hr className='govuk-section-break govuk-section-break--xl govuk-section-break--visible' aria-hidden></hr>

          {/* Claims list */}

          {children}
          <Heading className="govuk-heading-m" headingLevel={2}>{t('MAKE_A_CLAIM')}</Heading>

          {hideShowBeginNewClaim()}

          <Heading className="govuk-heading-m" headingLevel={2}>{t('GET_HELP_ONLINE')}</Heading>
          <p className='govuk-body'>
            <a href='https://www.tax.service.gov.uk/ask-hmrc/chat/child-benefit' className='govuk-link' rel='noreferrer noopener' target='_blank'>
              {t('ASK_HMRC_ONLINE')} {t('OPENS_IN_NEW_TAB')}
            </a>
          </p>

          <p className='govuk-body'>{t('ASK_HMRC_DIGITAL')}</p>

          <ul className='govuk-list govuk-list--bullet'>
            <li>
              <span className='govuk-body'>{t('CLAIMING_CHILD_BENEFIT')}</span>
            </li>
            <li>
              <span className='govuk-body'>{t('THE_HIGH_INCOME_CHB_TAX_CHARGE')}</span>
            </li>
            <li>
              <span className='govuk-body'>{t('ANY_CHANGE_OF_CIRCUMSTANCE')}</span>
            </li>
          </ul>
        </div>
      </div>
      {
        config?.serverConfig && config?.serverConfig?.nuanceEnabled && (
          <ChatBot config={() => nuanceConfig(config)} mdtpSessionID={mdtpSessionID} nuanceID={nonceID} />
        )
      }
    </MainWrapper >
  );
}
