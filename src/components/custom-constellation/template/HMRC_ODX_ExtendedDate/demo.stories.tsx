import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';

import HmrcOdxExtendedDate from './index';
import { pyReviewRaw } from './mock';
import { TextInputWrapper } from 'hmrc-dxapi-components-package';
import { ErrorMsgContext, ReadOnlyDefaultFormContext } from '../../../helpers/HMRCAppContext';
import useIsOnlyField from '../../../helpers/hooks/QuestionDisplayHooks';

const meta: Meta<typeof HmrcOdxExtendedDate> = {
  title: 'HmrcOdxExtendedDate',
  component: HmrcOdxExtendedDate,
  excludeStories: /.*Data$/,
  parameters: {
    type: 'TwoColumnForm'
  }
};

export default meta;
type Story = StoryObj<typeof HmrcOdxExtendedDate>;

//
const renderField = resolvedProps => {
  const TextInput = TextInputWrapper({
    readOnlyDefaultFormContext: ReadOnlyDefaultFormContext,
    errorsContext: ErrorMsgContext,
    isOnlyFieldHook: useIsOnlyField
  });

  return <TextInput {...resolvedProps} />;
};
const mockPCore = {
  // getContainerUtils: () => ({
  //   getActiveContainerItemName: (target: string) => target
  // }),

  // getStore: () => ({
  //   getState: () => ({
  //     data: {
  //       [`${PCore.getConstants?.()?.APP?.APP || 'app'}/primary`]: {
  //         caseInfo: {
  //           caseTypeID: 'HMRC-ChB-Work-HICBCPreference'
  //         }
  //       }
  //     }
  //   })
  // }),

  getLocaleUtils: () => ({
    getLocaleValue: (value: string) => value
  }),

  onPCoreReady: (cb: () => void) => cb(),

  getConstants: () => ({
    APP: {
      APP: 'app'
    }
  })
} as unknown as typeof PCore;
export const BaseHmrcOdxExtendedDate: Story = args => {
  const [day, setDay] = useState('1');
  const [month, setMonth] = useState('2');
  const [year, setYear] = useState('3');

  (window as any).PCore = {
    getContainerUtils: () =>
    ({
      getActiveContainerItemName: (target: string) => target
    } as any),

    getStore: () => ({
      getState: () => ({
        data: {
          'app/primary': {
            caseInfo: {
              caseTypeID: 'HMRC-ChB-Work-HICBCPreference'
            }
          }
        }
      })
    }),

    getConstants: () => ({
      APP: { APP: 'app' }
    })
  } as any;
  // Components Props
  const regionChildrenResolved = [
    {
      readOnly: true,
      value: day,
      label: 'Day',
      onChange: val => {
        setDay(val.target.value);
      },
      getPConnect: () => {
        return {
          getPageReference: () => {
            return 'PageReference.Day';
          },
          setInheritedProp: (propName, propValue) => {
            console.log(`Setting inherited prop: ${propName} = ${propValue}`);
          },
          getActionsApi: () => {
            console.log('Actions API called');
          },
          getStateProps: () => {
            console.log('State Props called');
            return { value: day };
          }
        };
      }
    },
    {
      readOnly: true,
      value: month,
      label: 'Month',
      onChange: val => {
        setMonth(val.target.value);
      },
      getPConnect: () => {
        return {
          getPageReference: () => {
            return 'PageReference.Month';
          },
          setInheritedProp: (propName, propValue) => {
            console.log(`Setting inherited prop: ${propName} = ${propValue}`);
          },
          getActionsApi: () => {
            console.log('Actions API called');
          },
          getStateProps: () => {
            console.log('State Props called');
            return { value: day };
          }
        };
      }
    },
    {
      readOnly: undefined,
      value: year,
      label: 'Year',
      onChange: val => {
        setYear(val.target.value);
      },
      getPConnect: () => {
        return {
          getPageReference: () => {
            return 'PageReference.Year';
          },
          setInheritedProp: (propName, propValue) => {
            console.log(`Setting inherited prop: ${propName} = ${propValue}`);
          },
          getActionsApi: () => {
            console.log('Actions API called');
          },
          getStateProps: () => {
            console.log('State Props called');
            return { value: day };
          }
        };
      }
    }
  ];
  const props = {
    template: 'HMRC_ODX_ExtendedDate',
    helperText: 'Parent Helper Text Example',
    getPConnect: () => {
      return {
        getChildren: () => {
          return pyReviewRaw.children;
        },
        createComponent: config => {
          switch (config.config.value) {
            case '@P .Day':
              return renderField(regionChildrenResolved[0]);
            case '@P .Month':
              return renderField(regionChildrenResolved[1]);
            case '@P .Year':
              return renderField(regionChildrenResolved[2]);
            default:
              break;
          }
        }
      };
    }
  };

  // Mock 3 TextInputs From PEGA
  const dayTextinput = pyReviewRaw.children[0].children.map(child => {
    return props.getPConnect().createComponent(child);
  });
  const monthTextInput = pyReviewRaw.children[1].children.map(child => {
    return props.getPConnect().createComponent(child);
  });
  const yearTextInput = pyReviewRaw.children[2].children.map(child => {
    return props.getPConnect().createComponent(child);
  });

  return (
    <HmrcOdxExtendedDate {...props} {...args}>
      {dayTextinput[0]}
      {monthTextInput[0]}
      {yearTextInput[0]}
    </HmrcOdxExtendedDate>
  );
};

BaseHmrcOdxExtendedDate.args = {};
