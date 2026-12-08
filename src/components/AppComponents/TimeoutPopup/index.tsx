import React from 'react';
import { useTranslation } from 'react-i18next';
import AuthorisedModal from './AuthorisedModal';
import UnAuthTimeoutPopupContent from './UnAuthTimeoutPopupContent';
import UnAuthTimeoutPopupContentForConfirmationPage from './UnAuthTimeoutPopupContentForConfirmationPage';

interface TimeoutPopupPropTypes {
  appName?: string;
  show: boolean;
  staySignedinHandler: () => void;
  signoutHandler: () => void;
  isAuthorised: boolean;
  isConfirmationPage?: boolean;
  userTimeoutDelete?: () => void;
}

export default function TimeoutPopup({
  appName,
  show,
  staySignedinHandler,
  signoutHandler,
  userTimeoutDelete,
  isAuthorised,
  isConfirmationPage,
}: TimeoutPopupPropTypes) {
  const { t } = useTranslation();

  const renderUnAuthPopupContent = () => {
    const buttonLabel = appName && appName !== 'EDUCATION_START' ? t('CONTINUE_CLAIM') : t('CONTINUE_REQUEST');

    return isConfirmationPage ? (
      <UnAuthTimeoutPopupContentForConfirmationPage isOpen={show} staySignedinHandler={staySignedinHandler} signoutHandler={signoutHandler} />
    ) : (
      <UnAuthTimeoutPopupContent
        isOpen={show}
        buttonLabel={buttonLabel}
        staySignedinHandler={staySignedinHandler}
        userTimeoutDelete={userTimeoutDelete}
      />
    );
  };

  return (
    <>
       {show && (isAuthorised
      ? <AuthorisedModal isOpen={show} staySignedinHandler={staySignedinHandler} signoutHandler={signoutHandler} />
      : renderUnAuthPopupContent())}
    </>
  );
}
