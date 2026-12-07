import { useEffect, useState } from 'react';
import { getSdkConfig } from '@pega/auth/lib/sdk-auth-manager';
import { useTranslation } from 'react-i18next';

export default function useHMRCExternalLinks() {
  const [referrerURL, setReferrerURL] = useState<string | null>(null);
  const [hmrcURL, setHmrcURL] = useState<string | null>(null);
  const [feedbackURL, setFeedbackURL] = useState<string | null>(null);
  const [journeyFeedbackUrlMapping, setJourneyFeedbackUrlMapping] = useState<{
    [key: string]: string;
  }>({});
  const [serviceNavigationLinks, setServiceNavigationLinks] = useState<{ href: string; label: string }[]>([]);

  const { t, i18n } = useTranslation();

  // Separate useEffect for config (runs once)
  useEffect(() => {
    const getReferrerURL = async () => {
      const {
        serverConfig: { sdkContentServerUrl, sdkHmrcURL, sdkFeedbackURL, journeyFeedbackEndpoints }
      } = await getSdkConfig();
      setReferrerURL(sdkContentServerUrl);
      setHmrcURL(sdkHmrcURL);
      setFeedbackURL(sdkFeedbackURL);
      setJourneyFeedbackUrlMapping(journeyFeedbackEndpoints || {});
    };
    getReferrerURL();
  }, []);

  useEffect(() => {
    if (hmrcURL) {
      setServiceNavigationLinks([
        { href: `${hmrcURL}personal-account`, label: t('ACCOUNT_HOME') },
        { href: `${hmrcURL}personal-account/messages`, label: t('MESSAGES') },
        { href: `${hmrcURL}track`, label: t('CHECK_PROGRESS') },
        { href: `${hmrcURL}personal-account/profile-and-settings`, label: t('PROFILE_AND_SETTINGS') }
      ]);
    }
  }, [hmrcURL, i18n.language, t]);

  return { referrerURL, hmrcURL, feedbackURL, journeyFeedbackUrlMapping, serviceNavigationLinks };
}
