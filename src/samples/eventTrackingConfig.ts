import { useEffect } from 'react';
import { TrackerConfig, EventType, InteractionTracker } from 'hmrc-odx-features-and-functions';
import { getCurrentJourney } from '../components/helpers/utils';
import sdkConfig from '../../sdk-config.json';

const callClientActionDataPage = async payload => {
  if (!sdkConfig.serverConfig.CIP_Enable) {
    return;
  }
  if (typeof PCore === 'undefined') {
    return;
  }

  await PCore.getDataPageUtils().getPageDataAsync(
    'D_OnClientAction',
    'root',
    { ...payload },
    {
      invalidateCache: true
    }
  );
};

/*
  Sets up a new tracking event config, adding it to the list of tracking events
  Handles the default event config set up, minimising set up of new
*/

function setupNewEventTracker(eventConfig: Partial<TrackerConfig>): InteractionTracker {
  return new InteractionTracker({
    url: eventConfig.url ?? null,
    apiCallback: eventConfig.apiCallback ?? callClientActionDataPage,
    includeSelectors: eventConfig.includeSelectors,
    events: eventConfig.events,
    target: eventConfig.target,
    loggedEventType: eventConfig.loggedEventType
  });
}

const linkClickActionTargetBuilder = (e: Event) => {
  const targetHtml = (e.target as HTMLElement).closest('a');
  return targetHtml?.getAttribute('data-tracking-target') ?? null;
};

const outboundLinkTracker = setupNewEventTracker({
  includeSelectors: ['a[data-tracking-type="Outbound"]'],
  events: ['click'],
  target: linkClickActionTargetBuilder,
  loggedEventType: EventType.Outbound
});

const signoutLinkTracker = setupNewEventTracker({
  includeSelectors: ['a[data-tracking-type="Signout"]'],
  events: ['click'],
  target: () => {
    const headings = Array.from(document.querySelectorAll('H1:not(#govuk-timeout-heading)'));
    const heading = headings.find(h => h.textContent && h.textContent.trim() !== '')?.textContent;
    return `Sign out <${heading}> <${getCurrentJourney()}>`;
  },
  loggedEventType: EventType.Outbound
});

const feedbackTracker = setupNewEventTracker({
  includeSelectors: ['a[data-tracking-type="Feedback"]'],
  events: ['click'],
  target: () => {
    const headings = Array.from(document.querySelectorAll('H1:not(#govuk-timeout-heading)'));
    const heading = headings.find(h => h.textContent && h.textContent.trim() !== '')?.textContent;
    return `Feedback <${heading}> <${getCurrentJourney()}>`;
  },
  loggedEventType: EventType.Outbound
});

const pageNotWorkingTracker = setupNewEventTracker({
  includeSelectors: ['a[data-tracking-type="pageNotWorking"]'],
  events: ['click'],
  target: () => {
    const headings = Array.from(document.querySelectorAll('H1:not(#govuk-timeout-heading)'));
    const heading = headings.find(h => h.textContent && h.textContent.trim() !== '')?.textContent;
    return `Page not working properly <${heading}> <${getCurrentJourney()}>`;
  },
  loggedEventType: EventType.Outbound
});

const accountHomeTracker = setupNewEventTracker({
  includeSelectors: ['a[data-tracking-type="Account home"]'],
  events: ['click'],
  target: `Account home`,
  loggedEventType: EventType.Outbound
});

const messagesTracker = setupNewEventTracker({
  includeSelectors: ['a[data-tracking-type="Messages"]'],
  events: ['click'],
  target: `Messages`,
  loggedEventType: EventType.Outbound
});

const checkProgressTracker = setupNewEventTracker({
  includeSelectors: ['a[data-tracking-type="Check progress"]'],
  events: ['click'],
  target: `Check progress`,
  loggedEventType: EventType.Outbound
});

const profileSettingsTracker = setupNewEventTracker({
  includeSelectors: ['a[data-tracking-type="Profile and settings"]'],
  events: ['click'],
  target: `Profile and settings`,
  loggedEventType: EventType.Outbound
});

const viewRecentPaymentTracker = setupNewEventTracker({
  includeSelectors: ['a[data-tracking-type="View recent payments"]'],
  events: ['click'],
  target: `Proof of Entitlement - Child Benefit payment history`,
  loggedEventType: EventType.Link
});


const viewProofOfEntitlementTracker = setupNewEventTracker({
  includeSelectors: ['a[data-tracking-type="View proof of entitlement"]'],
  events: ['click'],
  target: `Child Benefit payment history - Proof of Entitlement`,
  loggedEventType: EventType.Link
});

function useEventTracking() {
  useEffect(() => {

    if (!sdkConfig.serverConfig.CIP_Enable) {
      return;
    }

    outboundLinkTracker.startEventTracking();
    signoutLinkTracker.startEventTracking();
    feedbackTracker.startEventTracking();
    pageNotWorkingTracker.startEventTracking();
    accountHomeTracker.startEventTracking();
    messagesTracker.startEventTracking();
    checkProgressTracker.startEventTracking();
    profileSettingsTracker.startEventTracking();
    viewRecentPaymentTracker.startEventTracking();
    viewProofOfEntitlementTracker.startEventTracking();
    return () => {
      outboundLinkTracker.stopEventTracking();
      signoutLinkTracker.stopEventTracking();
      feedbackTracker.stopEventTracking();
      pageNotWorkingTracker.stopEventTracking();
      accountHomeTracker.stopEventTracking();
      messagesTracker.stopEventTracking();
      checkProgressTracker.stopEventTracking();
      profileSettingsTracker.stopEventTracking();
      viewRecentPaymentTracker.stopEventTracking();
      viewProofOfEntitlementTracker.stopEventTracking();
    };
  }, []);
}

export default useEventTracking;
export { callClientActionDataPage };
