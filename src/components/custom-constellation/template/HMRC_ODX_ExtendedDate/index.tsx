import { PropsWithChildren, ReactElement } from 'react';
import { PConnProps } from '@pega/react-sdk-components/lib/types/PConnProps';

interface HmrcOdxExtendedDateProps extends PConnProps {
  // If any, enter additional props that only exist on this component
}

// Duplicated runtime code from React SDK

// props passed in combination of props from property panel (config.json) and run time props from Constellation
export default function HmrcOdxExtendedDate(props: PropsWithChildren<HmrcOdxExtendedDateProps>) {
  const { children } = props;
  const regionDateComponents = children as ReactElement[];

  if (regionDateComponents.length !== 3) {
    console.error(
      `Expected 3 Region components - Day, Month and Year: ${regionDateComponents.length}`
    );
  }

  const regionDayPConnect = regionDateComponents[0].props.getPConnect?.();
  const pageReference = regionDayPConnect?.getPageReference();
  const formattedPageReference = pageReference.includes('.')
    ? pageReference.split('.').pop()
    : null;

  regionDateComponents.map(childElement => {
    const regionPConnect = childElement.props.getPConnect?.();

    if (!regionPConnect) return null;

    const textInputChild = regionPConnect.getChildren?.()?.[0];
    const textInputPConnect = textInputChild?.getPConnect?.();

    const stateProps = textInputPConnect?.getStateProps?.() || {};
    const hasError = stateProps.hasMessages === true;
    const propertyName = stateProps.value || '';
    const formattedPropertyName = propertyName.includes('.') ? propertyName.split('.').pop() : '';
    const isYear = formattedPropertyName === 'Year';
    const widthClass = isYear ? 'govuk-input--width-4' : 'govuk-input--width-2';

    // Set props to be passed to the child TextInput component
    regionPConnect.setInheritedProp(
      'className',
      `govuk-input govuk-date-input__input ${widthClass}${hasError ? ' govuk-input--error' : ''}`
    );
    regionPConnect.setInheritedProp(
      'fieldId',
      `${formattedPageReference}-${formattedPropertyName}`
    );
    regionPConnect.setInheritedProp('name', `${formattedPageReference}-${formattedPropertyName}`);
    regionPConnect.setInheritedProp('inputMode', 'numeric');
    regionPConnect.setInheritedProp('type', 'text'); // GDS has input = numeric and type text https://design-system.service.gov.uk/components/date-input/
    regionPConnect.setInheritedProp('maxLength', isYear ? 4 : 2);
    regionPConnect.setInheritedProp('showErrors', false);
    regionPConnect.setInheritedProp('isExtendedDate', true);
    regionPConnect.setInheritedProp(
      'aria-describedby',
      hasError
        ? `${formattedPageReference}-error ${formattedPageReference}-hint`
        : `${formattedPageReference}-hint`
    );

    return {};
  });

  return (
    <div className='govuk-date-input'>
      <div className='govuk-date-input__item'>{regionDateComponents[0]}</div>
      <div className='govuk-date-input__item'>{regionDateComponents[1]}</div>
      <div className='govuk-date-input__item'>{regionDateComponents[2]}</div>
    </div>
  );
}
