import React, { useContext, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import AppContextEducation from './../../../samples/EducationStart/reuseables/AppContextEducation'; // TODO: Once this code exposed to common folder, we will refer AppContext from reuseable components
import { useLocation } from 'react-router-dom';
import { CustomView, getUA } from 'react-device-detect';
import { getSdkConfig } from '@pega/auth/lib/sdk-auth-manager';
import { GOVUKFooter, VisuallyHidden, PageTemplate } from 'hmrc-gds-react-components';

export default function AppFooter() {
  const { t } = useTranslation();
  const location = useLocation();
  const { serviceParam, serviceName, appNameHeader } = useContext(AppContextEducation);

  const searchParams = new URLSearchParams(location.search);

  // Default for all services
  const serviceParamUpdate = serviceParam || searchParams.get('serviceParam') || 'ChB';
  const appNameUpdate = appNameHeader || searchParams.get('appname') || 'CLAIM_CHILD_BENEFIT';
  const serviceNamePageTitle =
    serviceName || searchParams.get('serviceNamePageTitle') || 'CLAIM_CHILD_BENEFIT';

  const [mobileAppUA, setMobileAppUA] = useState<string>('');
  const [basepath, setBasepath] = useState('');

  useEffect(() => {
    getSdkConfig()
      .then(sdkConfig => {
        const url = sdkConfig.serverConfig.sdkContentServerUrl;
        setBasepath(url);
        if (sdkConfig && sdkConfig.mobileApp && sdkConfig.mobileApp.mobileAppUserAgent) {
          setMobileAppUA(sdkConfig.mobileApp.mobileAppUserAgent);
        } else {
          setMobileAppUA('/');
        }
      })
      .catch(error => {
        console.error('Error fetching SDK config:', error);
      });
  }, []);

  const contentWithSimpleLinks = [
    {
      links: [
        { linkText: t('COOKIES'), linkHref: `${basepath}cookies?appname=${appNameUpdate}&serviceParam=${serviceParamUpdate}&serviceNamePageTitle=${serviceNamePageTitle}`, newTabTextKey: t('OPENS_IN_NEW_TAB') },
        {
          linkText: t('ACCESSIBILITY'), linkHref: 'https://www.tax.service.gov.uk/accessibility-statement/child-benefit-make-a-claim', newTabTextKey: t('OPENS_IN_NEW_TAB')
        },
        {
          linkText: t('PRIVACY'), linkHref: 'https://www.gov.uk/government/publications/data-protection-act-dpa-information-hm-revenue-and-customs-hold-about-you', newTabTextKey: t('OPENS_IN_NEW_TAB')
        },
        {
          linkText: t('TERMS_CONDITIONS'), linkHref: 'https://www.tax.service.gov.uk/help/terms-and-conditions', newTabTextKey: t('OPENS_IN_NEW_TAB')
        },
        {
          linkText: t('HELP'), linkHref: 'https://www.gov.uk/help', newTabTextKey: t('OPENS_IN_NEW_TAB')
        },
        {
          linkText: t('CONTACT'), linkHref: 'https://www.gov.uk/government/organisations/hm-revenue-customs/contact', newTabTextKey: t('OPENS_IN_NEW_TAB')
        },
        {
          linkText: t('CYMRAEG'), linkHref: 'https://www.gov.uk/cymraeg', newTabTextKey: '(yn agor tab newydd)', lang: 'cy', hrefLang: 'cy',
        }
      ],
    }
  ];

  const licence = {
    textStart: t('FOOTER_LISCENSE_P1'),
    linkText: t('FOOTER_LISCENSE_LINK'),
    linkHref: 'https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/',
    textEnd: t('FOOTER_LISCENSE_P2'),
    opensInNewTab: true
  };

  const copyrightText = t('COPYRIGHT');

  return (
    <CustomView condition={!getUA.toLocaleLowerCase().includes(mobileAppUA)}>
      <PageTemplate.Footer>
        <GOVUKFooter.Root>
          <GOVUKFooter.WidthContainer>
            <GOVUKFooter.Crown />
            <GOVUKFooter.Meta>
              <GOVUKFooter.MetaItem grow>
                <GOVUKFooter.InlineListHeading>
                  {t('SUPPORT_LINKS')}
                </GOVUKFooter.InlineListHeading>
                <GOVUKFooter.InlineList>
                  {contentWithSimpleLinks[0].links.map(link => (
                    <GOVUKFooter.ListItem key={link.linkHref} variant="inline">
                      <GOVUKFooter.Link href={link.linkHref} opensInNewTab lang={link.lang} hrefLang={link.hrefLang}>
                        {link.linkText}
                        <VisuallyHidden>
                          {link.newTabTextKey}
                        </VisuallyHidden>
                      </GOVUKFooter.Link>
                    </GOVUKFooter.ListItem>
                  ))}
                </GOVUKFooter.InlineList>
                <GOVUKFooter.LicenceLogo />
                <GOVUKFooter.LicenceDescription>
                  {licence.textStart}{' '}
                  <GOVUKFooter.LicenceLink opensInNewTab={true}>
                    {licence.linkText}
                    <VisuallyHidden>{t('OPENS_IN_NEW_TAB')}</VisuallyHidden>
                  </GOVUKFooter.LicenceLink>
                  {licence.textEnd}
                </GOVUKFooter.LicenceDescription>
              </GOVUKFooter.MetaItem>
              <GOVUKFooter.MetaItem>
                <GOVUKFooter.CopyrightLink opensInNewTab={true}>
                  {copyrightText}
                  <VisuallyHidden>{t('OPENS_IN_NEW_TAB')}</VisuallyHidden>
                </GOVUKFooter.CopyrightLink>
              </GOVUKFooter.MetaItem>
            </GOVUKFooter.Meta>
          </GOVUKFooter.WidthContainer>
        </GOVUKFooter.Root>
      </PageTemplate.Footer>
    </CustomView>
  );
}
