import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import Button from '../../../BaseComponents/Button/Button';
import { useTranslation } from 'react-i18next';
import { isCHBJourney, isEdStartUnauthCase, isEduStartJourney } from '../../../helpers/utils';

export default function ActionButtons(props) {
  const { arMainButtons, arSecondaryButtons, onButtonPress, isUnAuth, isHICBC, getPConnect } =
    props;
  const [isDisabled, setIsDisabled] = useState(false);
  const localizedVal = PCore.getLocaleUtils().getLocaleValue;
  const localeCategory = 'Assignment';
  // This is for chb tactical solution only
  const taskListStepId = 'SubProcessSF7_AssignmentSF1';
  const thePConn = getPConnect();
  const context = thePConn.getContextName();

  interface ResponseType {
    CYAStepID: string;
    CurrentStepId: string;
  }

  const contextWorkarea = PCore.getContainerUtils().getActiveContainerItemName(
    `${PCore.getConstants().APP.APP}/primary`
  );
  const flowActionId = PCore.getStoreValue(
    '.ID',
    'caseInfo.assignments[0].actions[0]',
    contextWorkarea
  );
  const isDeclarationPage = flowActionId?.toLowerCase()?.includes('declaration');
  const isInterruptionPage = flowActionId?.toLowerCase()?.includes('checkdata');
  const isChbBankDetailsInterruptionPage = flowActionId
    ?.trim()
    ?.toLowerCase()
    ?.includes('bankdetailshasissue');
  const { t } = useTranslation();
  function _onButtonPress(sAction: string, sButtonType: string) {
    onButtonPress(sAction, sButtonType);
  }
  function navigateToTaskList(event) {
    event.preventDefault();
    thePConn.getActionsApi().navigateToStep(taskListStepId, context);
  }

  async function navigateToCYA(event, dataPageName, flowAction) {
    event.preventDefault();
    const options = {
      invalidateCache: true
    };

    if (isDisabled) return;
    setIsDisabled(true);

    try {
      const pageData: ResponseType = (await PCore.getDataPageUtils().getPageDataAsync(
        dataPageName,
        'root',
        {
          FlowActionName: flowAction,
          CaseID: thePConn.getCaseSummary().content.pyID,
          ...(isEduStartJourney() && { ApplicationName: 'EDStart' })
        },
        options
      )) as ResponseType;

      const stepID = pageData?.CYAStepID || pageData?.CurrentStepId;
      if (stepID) {
        await thePConn.getActionsApi().navigateToStep(stepID, context);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setIsDisabled(false);
    }
  }

  useEffect(() => {
    setIsDisabled(false);
  }, [isDeclarationPage]);

  function renderButtonName(mButton) {
    const buttonMap = {
      Continue: t('SAVE_AND_CONTINUE'),
      ContinueOnly: t('CONTINUE'),
      TryAgain: t('TRY_AGAIN')
    };

    if (!isUnAuth && !isHICBC && buttonMap[mButton]) {
      return buttonMap[mButton] || localizedVal(mButton, localeCategory);
    }

    return localizedVal(mButton, localeCategory);
  }

  return (
    <>
      <div className='govuk-button-group govuk-!-padding-top-4'>
        {arMainButtons.map(mButton =>
          mButton.name !== 'Hidden' ? (
            <Button
              variant='primary'
              onClick={e => {
                e.preventDefault();
                e.target.blur();
                if (isInterruptionPage) {
                  navigateToCYA(e, 'D_GetStepIdByApplicationAndAction', 'CheckYourAnswers');
                } else if (isChbBankDetailsInterruptionPage) {
                  navigateToCYA(e, 'D_GetCurrentCYAStepID', 'BankDetailsHasIssue');
                } else {
                  _onButtonPress(mButton.jsAction, 'primary');
                }
              }}
              key={mButton.actionID}
              attributes={{ type: 'submit' }}
            >
              {renderButtonName(mButton.name)}
            </Button>
          ) : null
        )}
        {/* this changes is just for ed start journey then its temporary fix that we are doing and later while integrating Action button common component this will be removed.
        */}
        {!isUnAuth &&
          arSecondaryButtons.map(sButton => {
            const isSaveAndComeBackLater =
              isEduStartJourney() &&
              sButton.name?.toLowerCase() === 'save and come back later';
            if (!(isSaveAndComeBackLater && !isDeclarationPage)) {
              return null;
            }
            return (
              <Button
                variant='secondary'
                key={sButton.actionID}
                attributes={{ type: 'button' }}
                onClick={e => {
                  e.preventDefault();
                  e.target.blur();
                  _onButtonPress(sButton.jsAction, 'secondary');
                }}
              >
                {localizedVal(sButton.name, localeCategory)}
              </Button>
            );
          })}
        {isDeclarationPage && isCHBJourney() && !isEdStartUnauthCase() && (
          <Button
            variant='secondary'
            disabled={isDisabled}
            attributes={{ type: 'button' }}
            onClick={e => {
              setIsDisabled(true);
              navigateToTaskList(e);
            }}
          >
            {t('RETURN_TO_CHANGE_ANSWERS')}
          </Button>
        )}
        {isDeclarationPage && isEduStartJourney() && (
          <Button
            variant='secondary'
            onClick={e => {
              navigateToCYA(e, 'D_GetStepIdByApplicationAndAction', 'CheckYourAnswers');
            }}
          >
            {t('RETURN_TO_CHANGE_ANSWERS')}
          </Button>
        )}
      </div>

      {!isUnAuth &&
        arSecondaryButtons.map(sButton => {
          if (sButton.actionID === 'back' || sButton.name === 'Hidden') {
            return null;
          }

          const isSaveAndComeBackLater =
            isEduStartJourney() &&
            sButton.name?.toLowerCase() === 'save and come back later';
          {/* this changes is just for ed start journey then its temporary fix that we are doing and later while integrating Action button common component this will be removed.
        */}
          if (isSaveAndComeBackLater) {
            if (!isDeclarationPage) {
              return null;
            }

            return (
              <Button
                variant='link'
                key={sButton.actionID}
                onClick={e => {
                  e.preventDefault();
                  e.target.blur();
                  _onButtonPress(sButton.jsAction, 'secondary');
                }}
              >
                {localizedVal(sButton.name, localeCategory)}
              </Button>
            );
          }

          if (sButton.name?.toLowerCase().indexOf('save') === -1) {
            return null;
          }

          return (
            <Button
              variant='link'
              key={sButton.actionID}
              onClick={e => {
                e.preventDefault();
                e.target.blur();
                _onButtonPress(sButton.jsAction, 'secondary');
              }}
            >
              {localizedVal(sButton.name, localeCategory)}
            </Button>
          );
        })}
    </>
  );
}

ActionButtons.propTypes = {
  arMainButtons: PropTypes.array,
  arSecondaryButtons: PropTypes.array,
  onButtonPress: PropTypes.func,
  isUnAuth: PropTypes.bool,
  isHICBC: PropTypes.bool,
  getPConnect: PropTypes.func.isRequired
  // buildName: PropTypes.string
};

ActionButtons.defaultProps = {
  arMainButtons: [],
  arSecondaryButtons: []
  // buildName: null
};
