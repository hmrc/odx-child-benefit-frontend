import React, { ReactNode, useEffect, useState, Fragment } from 'react';
import { Grid } from '@pega/cosmos-react-core';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { GBdate, isSingleEntity } from '../../../helpers/utils';
import StyledHmrcOdxGdsSummaryCardWrapper from './styles';

export default function HmrcOdxGdsSummaryCard(props) {
  const { children, NumCols, sectionHeader, getPConnect, useType } = props;
  const translationDataPage = props.localizationBaseClass;
  const localePath = props.localePath;
  const containerItemID = getPConnect().getContextName();
  const [pageReference, setPageReference] = useState('');
  const { t } = useTranslation();
  const nCols = parseInt(NumCols, 8);
  const [formElms, setFormElms] = useState<ReactNode[]>([]); // Initialize as an empty array of React Nodes
  let itemName = '';
  switch (useType) {
    case '1':
      sessionStorage.setItem('isChildSummaryScreen', 'true');
      itemName = t('GDS_INFO_ITEM_CHILD');
      break;
    case '2':
      itemName = t('GDS_INFO_ITEM_NATIONALITY');
      break;
    case '3':
      itemName = t('GDS_INFO_ITEM_COUNTRY');
      break;
    case '4':
      itemName = t('GDS_INFO_ITEM_NAME');
      break;
    default:
      break;
  }
  const [childName, setChildName] = useState(itemName);

  const refreshElements = () => {
    const elms: string[] = [];
    let finalELms: string[] = [];
    const region = children[0] ? children[0].props.getPConnect() : null;
    setPageReference(region.getPageReference());
    if (region?.getChildren()) {
      region.getChildren().forEach(child => {
        child.getPConnect().setInheritedProp('readOnly', true);
        const temp = {};
        child.getPConnect().getConfigProps(temp);
        elms.push(child.getPConnect().getComponent());
        if (useType === 1) {
          finalELms = elms.slice(0, -1);
        } else {
          finalELms = elms.slice(0);
        }
      });
      setFormElms(finalELms);
    }
  };

  useEffect(() => {
    PCore.getPubSubUtils().subscribe(
      'forceRefreshRootComponent',
      refreshElements,
      'forceRefreshRootComponent'
    );
    return () => {
      sessionStorage.setItem('isChildSummaryScreen', 'false');
      PCore.getPubSubUtils().unsubscribe('forceRefreshRootComponent', 'forceRefreshRootComponent');
    };
  }, []);

  const lang = sessionStorage.getItem('rsdk_locale')?.substring(0, 2) || 'en';

  useEffect(() => {
    refreshElements();
  }, [children[0], lang]);

  const [formattedValues, setFormattedValues] = useState<string[]>([]);

  useEffect(() => {
    // Populate formattedValues array when formElms change
    const values: string[] = formElms.map(field => {
      let formattedValue = '';

      formattedValue =
        (field as any)?.props?.label === 'Date of birth' ||
        (field as any)?.props?.label === 'Dyddiad geni' // TODO: Need to make more robust
          ? GBdate((field as any)?.props?.value)
          : (field as any)?.props?.value;
      return formattedValue;
    });

    setFormattedValues(values);
  }, [formElms, children]);

  useEffect(() => {
    formElms.forEach(field => {
      if (
        (field as any)?.props?.label === 'Name' ||
        (field as any)?.props?.label === 'Enw cyntaf'
      ) {
        setChildName((field as any)?.props?.value);
      }
    });
  }, [formElms]);

  const [hiddenText, setHiddenText] = useState('');

  useEffect(() => {
    if (!formattedValues || formattedValues.length === 0 || !childName) return;

    let combinedText;
    switch (useType) {
      case '2':
        combinedText = `${formattedValues[0]} ${childName}`;
        break;
      case '4':
        combinedText = `${t('POE_LABEL_NAME')} ${formattedValues[0]}`;
        break;
      default:
        combinedText = `${childName} ${formattedValues[0]}`;
        break;
    }

    if (combinedText !== hiddenText) {
      setHiddenText(combinedText);
    }
  }, [useType, formattedValues, childName]);

  const handleOnClick = (action: string, e: any) => {
    e.preventDefault();
    switch (action) {
      case t('GDS_ACTION_REMOVE'):
        getPConnect().setValue('.UserActions', 'Remove');
        getPConnect().getActionsApi().finishAssignment(containerItemID);
        break;
      case t('GDS_ACTION_CHANGE'):
        getPConnect().setValue('.UserActions', 'Amend');
        getPConnect().getActionsApi().finishAssignment(containerItemID);
        break;
      default:
        break;
    }
  };

  return (
    <StyledHmrcOdxGdsSummaryCardWrapper>
      {sectionHeader && <h2>{sectionHeader}</h2>}
      <Grid
        container={{
          cols: `repeat(${nCols}, minmax(0, 1fr))`,
          gap: 2
        }}
      >
        <div className='govuk-summary-card'>
          <div className='govuk-summary-card__title-wrapper'>
            {itemName && <h2 className='govuk-summary-card__title'>{itemName}</h2>}
            <ul className='govuk-summary-card__actions'>
              {!isSingleEntity(pageReference, getPConnect) && (
                <li className='govuk-summary-card__action remove-link'>
                  {' '}
                  <a
                    className='govuk-link'
                    href='#'
                    onClick={e => handleOnClick(t('GDS_ACTION_REMOVE'), e)}
                  >
                    {t('GDS_ACTION_REMOVE')}
                    <span className='govuk-visually-hidden'>{hiddenText}</span>
                  </a>
                </li>
              )}
              <li className='govuk-summary-card__action'>
                {' '}
                <a
                  className='govuk-link'
                  href='#'
                  onClick={e => handleOnClick(t('GDS_ACTION_CHANGE'), e)}
                >
                  {t('GDS_ACTION_CHANGE')}
                  <span className='govuk-visually-hidden'>{hiddenText}</span>
                </a>
              </li>
            </ul>
          </div>
          <div className='govuk-summary-card__content'>
            <dl className='govuk-summary-list'>
              {formElms.map((field, index) => {
                const key = new Date().getTime() + index;
                return (
                  <Fragment key={key}>
                    <div className='govuk-summary-list__row'>
                      <dt className='govuk-summary-list__key'>{(field as any).props.label}</dt>
                      <dd className='govuk-summary-list__value'>
                        {localePath && translationDataPage
                          ? PCore.getLocaleUtils().getLocaleValue(
                              formattedValues[index],
                              localePath,
                              translationDataPage
                            )
                          : formattedValues[index]}
                      </dd>
                    </div>
                  </Fragment>
                );
              })}
            </dl>
          </div>
        </div>
      </Grid>
    </StyledHmrcOdxGdsSummaryCardWrapper>
  );
}

HmrcOdxGdsSummaryCard.defaultProps = {
  NumCols: 1
};

HmrcOdxGdsSummaryCard.propTypes = {
  sectionHeader: PropTypes.string,
  getPConnect: PropTypes.func.isRequired,
  children: PropTypes.arrayOf(PropTypes.node).isRequired,
  NumCols: PropTypes.number
};
