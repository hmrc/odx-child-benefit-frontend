import React from 'react';
import { t } from 'i18next';
import { TimeoutPattern } from 'hmrc-gds-react-components';

export default function AuthorisedModal({ isOpen, staySignedinHandler, signoutHandler }) {
  return (
    <div>
      <TimeoutPattern
        isOpen={isOpen}
        staySignedinHandler={staySignedinHandler}
        signoutHandler={signoutHandler}
        autoSignoutHandler={signoutHandler}
        content={{
          title: t('YOURE_ABOUT_TO_BE_SIGNED_OUT'),
          message: t('FOR_YOUR_SECURITY_WE_WILL_SIGN_YOU_OUT'),
          buttonLabel: t('STAY_SIGNED_IN'),
          linkLabel: t('SIGN_OUT')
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
