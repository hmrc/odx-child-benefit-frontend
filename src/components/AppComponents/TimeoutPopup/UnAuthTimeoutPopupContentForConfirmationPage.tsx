import React from 'react';
import { t } from 'i18next';
import { TimeoutPattern } from 'hmrc-gds-react-components';

export default function UnAuthTimeoutPopupContentForConfirmationPage({ isOpen, staySignedinHandler, signoutHandler }) {
  return (
    <div>
      <TimeoutPattern
        isOpen={isOpen}
        staySignedinHandler={staySignedinHandler}
        signoutHandler={signoutHandler}
        autoSignoutHandler={signoutHandler}
        content={{
          title: t('FOR_YOUR_SECURITY'),
          message: t('AUTOMATICALLY_CLOSE_IN'),
          buttonLabel: t('STAY_ON_THIS_PAGE'),
          linkLabel: t('EXIT_THIS_PAGE')
        }}
        units={{
          minute: t('MINUTE'),
          minutes: t('MINUTES'),
          second: t('SECOND'),
          seconds: t('SECONDS')
        }}
      />
    </div>
  );
}
