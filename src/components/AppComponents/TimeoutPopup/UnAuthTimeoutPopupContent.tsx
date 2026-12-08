import { t } from 'i18next';
import React from 'react';
import { TimeoutPattern } from 'hmrc-gds-react-components';

export default function UnAuthTimeoutPopupContent({ buttonLabel, isOpen, staySignedinHandler, userTimeoutDelete }) {
  return (
    <div>
      <TimeoutPattern
        isOpen={isOpen}
        staySignedinHandler={staySignedinHandler}
        signoutHandler={userTimeoutDelete}
        autoSignoutHandler={userTimeoutDelete}
        content={{
          title: t('FOR_YOUR_SECURITY'),
          message: t('WE_WILL_DELETE_YOUR_ANSWERS'),
          buttonLabel,
          linkLabel: t('DELETE_YOUR_ANSWERS')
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
