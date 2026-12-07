import React from 'react';
import { useTranslation } from 'react-i18next';
import useHMRCExternalLinks from '../../helpers/hooks/HMRCExternalLinks';
import HideOnMobileView from '../../helpers/HideOnMobileView';
import { HMRCHeader, Link, PhaseBanner, ResearchBanner, ServiceNavigation, PageTemplate, BackLink } from 'hmrc-gds-react-components';
import LanguageToggle from '../LanguageToggle';
import AppFooter from '../AppFooter';
interface AppHeaderProps {
  handleSignout?: () => void;
  appname: string;
  serviceLink?: string;
  appNameClick?: () => void;
  researchBannerSignupLink?: string;
  handleBackClick?: (e: React.MouseEvent<HTMLAnchorElement, MouseEvent>) => void;
  backLink?: boolean;
  children?: React.ReactNode;
  serviceNavigationLinks?: { label: string; href: string; current?: boolean; }[];
}
export default function PageLayout(props: AppHeaderProps) {
  const {
    handleSignout,
    appname,
    serviceLink,
    appNameClick,
    children,
    researchBannerSignupLink = '',
    handleBackClick,
    backLink,
    serviceNavigationLinks
  } = props;
  const { t } = useTranslation();

  const handleLogout = (e?) => {
    e?.preventDefault();
    if (handleSignout) handleSignout();
  };

  const { hmrcURL } = useHMRCExternalLinks();
  const betaFeedbackUrl = `${hmrcURL}contact/beta-feedback?service=ChB&referrerUrl=${window.location.href}`;
  const urlSkipContent = `${window.location.pathname}#main-content`;

  function handleServiceName(e?) {
    e?.preventDefault();
    appNameClick();
  }

  return (
    <PageTemplate.Root>
      <HideOnMobileView>
        <a href={urlSkipContent} className='govuk-skip-link' data-module='govuk-skip-link'>
          {t('SKIP_TO_MAIN')}
        </a>
        <PageTemplate.Header>
          <HMRCHeader.Root>
            <HMRCHeader.WidthContainer>
              <HMRCHeader.LogoContainer>
                <HMRCHeader.LogoLink href='https://www.gov.uk/'>
                  <HMRCHeader.LogoImage />
                </HMRCHeader.LogoLink>
              </HMRCHeader.LogoContainer>
              {handleSignout && (
                <HMRCHeader.SignoutNav>
                  <HMRCHeader.SignoutLink
                    href='#'
                    onClick={handleLogout}
                    data-tracking-type='Signout'
                  >{t('SIGN_OUT')}</HMRCHeader.SignoutLink>
                </HMRCHeader.SignoutNav>
              )}
            </HMRCHeader.WidthContainer>
          </HMRCHeader.Root>

          <ServiceNavigation.Root aria-label={t('SERVICE_INFORMATION')}>
            <ServiceNavigation.WidthContainer inline>
              <ServiceNavigation.Container>
                <ServiceNavigation.Name>
                  <ServiceNavigation.Link
                    href={serviceLink}
                    onClick={appNameClick ? handleServiceName : undefined}
                  >{appname}</ServiceNavigation.Link>
                </ServiceNavigation.Name>
                {serviceNavigationLinks?.length > 0 && (
                  <ServiceNavigation.List menuLabel={t('MENU')} menuText={t('MENU')} aria-label={t('MENU')}>
                    {serviceNavigationLinks.map(link => (
                      <ServiceNavigation.Item key={link.href}>
                        <ServiceNavigation.Link
                          href={link.href}
                          current={link.current}
                          data-tracking-type={`${link.label}`}
                        >
                          {link.label}
                        </ServiceNavigation.Link>
                      </ServiceNavigation.Item>
                    ))}
                  </ServiceNavigation.List>
                )}
              </ServiceNavigation.Container>
              <LanguageToggle />
            </ServiceNavigation.WidthContainer>
          </ServiceNavigation.Root>

          <PhaseBanner.Root>
            <PhaseBanner.Tag>{t('BETA')}</PhaseBanner.Tag>

            <PhaseBanner.Text>
              {t('NEW_SERVICE')}{' '}
              <Link
                href={betaFeedbackUrl}
                data-tracking-type='Feedback'
                opensInNewTab
              > {t('BANNER_FEEDBACK_LINK')} {t('OPENS_IN_NEW_TAB')}</Link>.
            </PhaseBanner.Text>
          </PhaseBanner.Root>
          {researchBannerSignupLink && (
            <div className='govuk-width-container'>
              <ResearchBanner header={t('RESEARCH_BANNER_HEADING')} signupLink={researchBannerSignupLink} signupText={t('SIGNUP_TEXT')} hideButton />
            </div>
          )}
        </PageTemplate.Header>
      </HideOnMobileView>
      <div className='govuk-width-container'>
        {backLink && <BackLink href='#' handleBackLink={handleBackClick} text={t('BACK')} />}
        {children}
      </div>
      <AppFooter />
    </PageTemplate.Root>
  );
}
