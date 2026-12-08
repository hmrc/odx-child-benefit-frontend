import React, { useEffect, useState } from 'react';
import Button from '../../components/BaseComponents/Button/Button';
import { useTranslation } from 'react-i18next';
import MainWrapper from '../../components/BaseComponents/MainWrapper';
import setPageTitle from '../../components/helpers/setPageTitleHelpers';
import useServiceShuttered from '../../components/helpers/hooks/useServiceShuttered';
import ShutterServicePage from '../../components/AppComponents/ShutterService/ShutterServicePage';
import { BackLink, Link, Heading } from 'hmrc-gds-react-components';
import { SdkConfig, mdtpSessionID, nonceID } from './../../components/helpers/constants';
import { ChatBot } from 'hmrc-odx-features-and-functions';
import { getSdkConfig } from '@pega/auth/lib/sdk-auth-manager';
import {
  waitForInq,
  nuanceConfig
} from '../../components/helpers/utils';
import i18n from 'i18next';


interface PageMarkerResponse {
  PageMarker?: string;
}


const StartPage: React.FC<{
  onStart: React.MouseEventHandler;
  onBack: any;
  isStartButtonDisabled: boolean;
}> = ({ onStart, onBack, isStartButtonDisabled }) => {
  const { t } = useTranslation();
  const serviceShuttered = useServiceShuttered();
  const [config, setConfig] = useState<SdkConfig | null>(null);
  const h1 = document.getElementsByTagName("h1");

  useEffect(() => {
    setPageTitle();
  }, []);



  useEffect(() => {
    const englishHeader = i18n.getFixedT('en')('BEGIN_NEW_CHB_CLAIM');
    getSdkConfig().then(sdkConfig => {
      setConfig(sdkConfig);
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
  }, [i18n.isInitialized, h1]);

  useEffect(() => {
    if (config) {
      nuanceConfig(config);
    }
  }, [config]);


  return (
    <>
      {' '}
      {!serviceShuttered && (
        <>
          <BackLink
            text={t('BACK')}
            handleBackLink={onBack}
            key='StartPageBacklink'
          />
          <MainWrapper>
            <Heading className="govuk-heading-l" headingLevel={1}>{t('BEGIN_NEW_CHB_CLAIM')}</Heading>
            <p className='govuk-body'>
              {t('USE_THIS_FORM_TO_CLAIM')}
              <a
                className='govuk-link '
                target='_blank'
                rel='noopener noreferrer'
                href='https://www.gov.uk/child-benefit-16-19'
              >
                {t('USE_THIS_FORM_TO_CLAIM_CONTD')} {t('OPENS_IN_NEW_TAB')}
              </a>
              .
            </p>
            <Heading className="govuk-heading-m" headingLevel={2}>{t('WHO_CAN_APPLY')}</Heading>
            <p className='govuk-body'>{t('ONLY_ONE_PERSON_CAN')}</p>
            <p className='govuk-body'>{t('IF_YOU_ARE_IN_COUPLE')}</p>
            <p className='govuk-body'>{t('YOU_DONT_NEED_TO_BE_PARENT')}</p>
            <Heading className="govuk-heading-m" headingLevel={2}>{t('WHEN_TO_APPLY')}</Heading>
            <p className='govuk-body'>{t('CLAIM_AS_SOON_AS_BABY_IS_BORN')}</p>
            <p className='govuk-body'>{t('CHILD_MUST_BE_UNDER_16')}</p>
            <Heading className="govuk-heading-m" headingLevel={2}> {t('BEFORE_YOU_START')}</Heading>
            <p className='govuk-body'>{t('TO_COMPLETE_THIS_FORM_YOU_NEED')}</p>
            <ul className='govuk-list govuk-list--bullet'>
              <li> {t('BIRTH_CERTIFICATE')}</li>
              <li>{t('PASSPORT_OR_TRAVEL_DOCUMENT')}</li>
              <li>{t('ADOPTION_CERTIFICATE')}</li>
            </ul>
            <p className='govuk-body'>{t('YOU_WILL_ALSO_NEED')}</p>
            <ul className='govuk-list govuk-list--bullet'>
              <li>{t('YOUR_BANK_OR_BUILDING_DETAILS')}</li>
              <li>{t('YOUR_NINUMBER')}</li>
              <li>{t('PARTNERS_NINUMBER')}</li>
            </ul>
            <div className='govuk-warning-text'>
              <span className='govuk-warning-text__icon' aria-hidden='true'>
                !
              </span>
              <strong className='govuk-warning-text__text'>
                <span className='govuk-visually-hidden'>{t('WARNING')}</span>
                {t('DO_NOT_DELAY_MAKING')}
              </strong>
            </div>
            <Button variant='start' disabled={isStartButtonDisabled} onClick={onStart}>
              {t('START_NOW')}
            </Button>
            <p className='govuk-body'>
              {t('IF_YOU_HAVE_ANY_QUESTIONS_REG_CHB')}
              <Link
                href='https://www.gov.uk/government/organisations/hm-revenue-customs/contact/child-benefit'
                className='govuk-link'
                target="_blank"
                rel="noopener noreferrer">
                {t('CONTACT_THE_CHILD_BENEFIT_HELPLINE')} {t('OPENS_IN_NEW_TAB')}
              </Link>
            </p>
            {config?.serverConfig && config?.serverConfig?.nuanceEnabled && (
              <ChatBot
                config={() => nuanceConfig(config)}
                mdtpSessionID={mdtpSessionID}
                nuanceID={nonceID}
              />
            )}
          </MainWrapper>
        </>
      )}
      {serviceShuttered && <ShutterServicePage />}
    </>
  );
};

export default StartPage;
