import React, { useState, useEffect, useContext } from 'react';
import FieldSet from '../../../BaseComponents/FormGroup/FieldSet';
import handleEvent from '@pega/react-sdk-components/lib/components/helpers/event-utils';
import useIsOnlyField from '../../../helpers/hooks/QuestionDisplayHooks';
import ReadOnlyDisplay from '../../../BaseComponents/ReadOnlyDisplay/ReadOnlyDisplay';
import GDSCheckAnswers from '../../../BaseComponents/CheckAnswer/index';
import {
  ErrorMessage,
  ErrorMsgContext,
  FieldSetContext,
  ReadOnlyDefaultFormContext
} from '../../../helpers/HMRCAppContext';
import { checkStatus } from '../../../helpers/utils';

declare const PCore: any;

export default function Group(props) {
  const {
    children,
    heading,
    instructions,
    readOnly,
    getPConnect,
    helperText,
    placeholder,
    fieldId
  } = props;

  const thePConn = getPConnect();
  const actionsApi = thePConn.getActionsApi();
  const [stateChanged, setStateChanged] = useState(false);

  const { isOnlyField } = useIsOnlyField(props.displayOrder);
  const { hasBeenWrapped } = useContext(ReadOnlyDefaultFormContext);
  const { errorMsgs } = useContext(ErrorMsgContext);

  // This is added to distinguish the extended date template from a normal field group as duplicate error is coming for non extended date field
  const extendedDateTemplateName = 'CaptureDate';
  const isExtendedDateTemplate =
    thePConn?.getMetadata()?.children?.[0]?.config?.name === extendedDateTemplateName;

  // Doesn't seem that state change on children (checkboxes) causes refresh on the containing group,
  // working around with this for now
  useEffect(() => {
    if (stateChanged) {
      children.forEach(child => {
        PCore.getMessageManager().clearMessages({
          property: child.props.getPConnect().getStateProps().value,
          pageReference: child.props.getPConnect().getPageReference(),
          context: child.props.getPConnect().getContextName(),
          type: 'error'
        });
      });
      setStateChanged(false);
    }
  }, [stateChanged]);

  if (children?.length > 0) {
    const errors = [''];
    if (children[0].props?.getPConnect().getMetadata().type === 'Checkbox') {
      const valuesList = children
        .filter(child => {
          const childPConnect = child.props.getPConnect();
          const resolvedProps = childPConnect.resolveConfigProps(childPConnect.getConfigProps());

          return resolvedProps.value;
        })
        .map(child => {
          const childPConnect = child.props.getPConnect();
          const resolvedProps = childPConnect.resolveConfigProps(childPConnect.getConfigProps());
          return resolvedProps.caption;
        });
      const inprogressStatus = checkStatus();

      const getconfigAlternateDesignSystem = children[0].props.getPConnect().getMetadata()
        .config.configAlternateDesignSystem;

      if (getconfigAlternateDesignSystem) {
        let stepId = getconfigAlternateDesignSystem?.stepId;
        stepId = stepId.split('@L ').pop();
        if (
          hasBeenWrapped &&
          getconfigAlternateDesignSystem?.ShowChangeLink &&
          inprogressStatus === 'Open-InProgress'
        ) {
          return (
            <GDSCheckAnswers
              label={heading}
              value={valuesList}
              name={props.name}
              stepId={stepId}
              getPConnect={getPConnect}
              required={false}
              disabled={false}
              validatemessage=''
              onChange={undefined}
              readOnly={false}
              testId=''
              helperText={helperText}
              placeholder={placeholder}
              hideLabel={false}
            />
          );
        }
      }
      if (readOnly) {
        return <ReadOnlyDisplay value={valuesList} label={heading} />;
      }

      // Builds onChange handlers for exclusive options to clear relevant checkboxes
      let exclusiveOptionPropName;
      const nonExclusivePropNames = [];
      const unCheckExclusive = () => {
        if (exclusiveOptionPropName) {
          const defaultValue: any = false;
          handleEvent(actionsApi, 'changeNblur', exclusiveOptionPropName, defaultValue);
          setStateChanged(true);
        }
      };

      const unCheckNonExlcusives = () => {
        if (exclusiveOptionPropName && nonExclusivePropNames) {
          nonExclusivePropNames.forEach(propName => {
            const defaultValue: any = false;
            handleEvent(actionsApi, 'changeNblur', propName, defaultValue);
          });
          setStateChanged(true);
        }
      };

      let firstOptionPropertyName = null;
      children.forEach((child, index) => {
        const childPConnect = child.props.getPConnect();

        const resolvedProps = childPConnect.resolveConfigProps(childPConnect.getConfigProps());
        childPConnect.populateAdditionalProps(childPConnect.getConfigProps());
        errors.push(
          PCore.getMessageManager().getMessages({
            property: child.props.getPConnect().getStateProps().value,
            pageReference: child.props.getPConnect().getPageReference(),
            context: child.props.getPConnect().getContextName(),
            type: 'error'
          })[0]?.message
        );

        const formattedPropertyName =
          childPConnect.getStateProps().value &&
          childPConnect.getStateProps().value.split('.').pop();

        // Points error summary link to first checkbox in group
        if (!firstOptionPropertyName) {
          firstOptionPropertyName = formattedPropertyName;
        }
        // const fieldId = `${formattedContext}-${firstOptionPropertyName}`;
        childPConnect.setStateProps({ fieldId });

        // Register additonal props used for exclusive field handling (used in CheckBox overidden component)
        childPConnect.registerAdditionalProps({
          exclusiveOptionChangeHandler: unCheckExclusive,
          index
        });

        const arrayExclusiveOptions = [
          'none of these apply',
          'none of the above',
          "dim un o'r uchod",
          'dim un o’r rhain yn berthnasol'
        ];

        if (arrayExclusiveOptions.includes(resolvedProps.caption.toLowerCase())) {
          exclusiveOptionPropName = childPConnect.getStateProps().value;
          childPConnect.registerAdditionalProps({
            exclusiveOption: true,
            exclusiveOptionChangeHandler: unCheckNonExlcusives
          });
        } else {
          // @ts-ignore
          nonExclusivePropNames.push(childPConnect.getStateProps().value);
        }
      });

      const checkboxClasses = `govuk-checkboxes`;
      return (
        <FieldSet
          hintText={instructions}
          label={heading}
          legendIsHeading={isOnlyField}
          errorText={errors.join(' ').trim() !== '' ? errors.join(' ').trim() : null}
          {...props}
        >
          <div className={checkboxClasses} data-module='govuk-checkboxes'>
            {children}
          </div>
        </FieldSet>
      );
    }

    if (readOnly) {
      return <>{children}</>;
    }

    const childPConn = props.children[0]?.props.getPConnect();
    const pageReference: string = childPConn?.getPageReference(); // caseInfo.content
    const childName: string = childPConn?.getMetadata().config.context; // .POCDateOfBirth
    const childPageReference = `${pageReference}${childName}`; // caseInfo.content.POCDateOfBirth

    const errorMessages: ErrorMessage =
      errorMsgs.find(err => err.message?.pageReference === childPageReference)?.message || {};
    // {message: 'Your Date of Birth must include a day', pageReference: 'caseInfo.content.POCDateOfBirth', fieldId: 'POCDateOfBirth-Day', propertyName: '.Day'}

    const { message } = errorMessages;

    return (
      <FieldSetContext.Provider value={{ isInFieldSet: true }}>
        <FieldSet
          hintText={instructions}
          label={heading}
          legendIsHeading={isOnlyField}
          errorText={isExtendedDateTemplate ? message : ''}
          {...props}
          name={childName}
          legendClassOverrides='govuk-fieldset__legend govuk-fieldset__legend--m'
        >
          {children}
        </FieldSet>
      </FieldSetContext.Provider>
    );
  }
  return null;
}
