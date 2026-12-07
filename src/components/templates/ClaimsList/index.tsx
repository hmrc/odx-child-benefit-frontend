import React, { useEffect, useState } from 'react';
import Button from '../../../components/BaseComponents/Button/Button';
import PropTypes from 'prop-types';
import { scrollToTop, getServiceShutteredStatus } from '../../helpers/utils';
import { useTranslation } from 'react-i18next';
import useDateTimeFormatter from '../../helpers/hooks/useDateTimeFormatter';
import { SummaryList, WarningText, Heading } from 'hmrc-gds-react-components';

declare const PCore: any;

interface ClaimsListProps {
  thePConn;
  data;
  title;
  rowClickAction;
  buttonContent;
  caseId?;
  checkShuttered?;
}

type Claim = {
  claimRef: string;
  dateCreated: string;
  dateUpdated: string;
  childrenAdded?: boolean;
  children: {
    firstName: string;
    lastName: string;
    dob?: string;
  }[];
  actionButton?: React.ReactNode;
  status: { text: string; tagColour: string; };
};

export default function ClaimsList({ thePConn, data, title, rowClickAction, buttonContent, checkShuttered }: ClaimsListProps) {
  const { t } = useTranslation();
  const docIDForReturnSlip = 'CR0002';
  const locale = PCore.getEnvironmentInfo().locale.replaceAll('-', '_');
  const [claims, setClaims] = useState<Claim[]>([]);

  const statusMapping = status => {
    switch (status) {
      case 'Open-InProgress':
        return { text: t('IN_PROGRESS'), tagColour: 'blue' };
      case 'Pending-CBS':
      case 'Resolved-Completed':
      case 'Resolved-Rejected':
      case 'Pending-ManualInvestigation':
      case 'Pending-verify documentation':
      case 'Pending-awaiting documentation':
      case 'Pending-VerifyDocumentation':
      case 'Pending-SystemError':
      case 'Pending-AwaitingDocumentation':
      case 'Pending-Disallowance':
      case 'Resolved-Disallowance':
      case 'Pending-RivalInvestigation':
      case 'Resolved-CompleteRival':
        return { text: t('CLAIM_RECEIVED'), tagColour: 'purple' };
      default:
        return { text: status, tagColour: 'grey' };
    }
  };

  const containerManger = thePConn.getContainerManager();
  const resetContainer = () => {
    const context = PCore.getContainerUtils().getActiveContainerItemName(`${PCore.getConstants().APP.APP}/primary`);
    containerManger.resetContainers({
      context: 'app',
      name: 'primary',
      containerItems: [context]
    });
  };
  const { formatDate, getFormattedDate } = useDateTimeFormatter();

  async function _rowClick(row: any) {
    const { pzInsKey, pyAssignmentID } = row;

    const container = thePConn.getContainerName();
    const target = `${PCore.getConstants().APP.APP}/${container}`;

    sessionStorage.setItem('isComingFromPortal', 'true');
    sessionStorage.setItem('isEditMode', 'true');
    sessionStorage.removeItem('isComingFromTasklist');
    sessionStorage.removeItem('stepIDCYA');

    if (rowClickAction === 'OpenAssignment') {
      resetContainer();
      const openAssignmentOptions = { containerName: container };

      PCore.getMashupApi()
        .openAssignment(pyAssignmentID, target, openAssignmentOptions)
        .then(() => {
          scrollToTop();
        })
        .catch((err: Error) => console.log('Error : ', err));
    } else if (rowClickAction === 'OpenCase') {
      const status = await getServiceShutteredStatus();
      if (status) {
        checkShuttered(status);
      } else {
        PCore.getMashupApi()
          .openCase(pzInsKey, target, { pageName: 'SummaryClaim' })
          .then(() => {
            scrollToTop();
          });
      }
    }
  }

  function extractChildren(childrenJSON: string) {
    return JSON.parse(childrenJSON.slice(childrenJSON.indexOf(':') + 1));
  }

  const generateReturnSlip = (e: React.MouseEvent<HTMLAnchorElement, MouseEvent>, perCaseId: any) => {
    e.preventDefault();

    const options = {
      invalidateCache: true
    };
    PCore.getDataPageUtils()
      .getPageDataAsync(
        'D_DocumentContent',
        'root',
        {
          DocumentID: docIDForReturnSlip,
          Locale: locale,
          CaseID: perCaseId
        },
        options
      )
      .then(pageData => {
        const myWindow = window.open('');
        if (myWindow) {
          myWindow.document.write(pageData.DocumentContentHTML);
        }
      })
      .catch(err => {
        console.error(err);
      });
  };

  function getClaims() {
    const claimsData: Claim[] = [];
    data.forEach(item => {
      const claimItem: Claim = {
        claimRef: item.pyID,
        dateCreated: item.pxCreateDateTime,
        dateUpdated: item.pxUpdateDateTime,
        children: [],
        childrenAdded: item.Claim.Child.pyFirstName !== null,
        actionButton: (
          <>
            <Button
              attributes={{ className: 'govuk-button ' }}
              variant='secondary'
              onClick={() => {
                _rowClick(item);
              }}
            >
              {buttonContent}{' '}
              <span className='govuk-visually-hidden'>
                {' '}
                {t('CREATED').toLocaleLowerCase()} {getFormattedDate(item.pxCreateDateTime)}
              </span>
            </Button>
            {item.Claim.ShowPrintSlip && (
              <div className='govuk-body'>
                <a className='govuk-link' href='' onClick={e => generateReturnSlip(e, item.pzInsKey)} target='_blank' rel='noreferrer noopener'>
                  {t('VIEW_AND_PRINT_REPLY_SLIP')} {t('OPENS_IN_NEW_TAB')}
                </a>
              </div>
            )}{' '}
          </>
        ),

        status: statusMapping(item.pyStatusWork)
      };

      if (item.Claim.ChildrenJSON) {
        const additionalChildren = extractChildren(item.Claim.ChildrenJSON);

        additionalChildren.forEach(child => {
          const newChild = {
            firstName: child.name,
            lastName: ' ',
            dob: child.dob
          };
          claimItem.children.push(newChild);
        });
      } else {
        claimItem.children.push({
          firstName: item.Claim.Child.pyFirstName,
          lastName: item.Claim.Child.pyLastName,
          dob: item.Claim.Child.DateOfBirth
        });
      }
      claimsData.push(claimItem);
    });

    return claimsData;
  }

  useEffect(() => {
    setClaims([...getClaims()]);
  }, [data, title]);

  return (
    <>
      {claims.length !== 0 && (
        <Heading headingLevel={2} className={title === 'Child Benefit submitted claims' ? 'govuk-heading-l govuk-!-padding-top-2' : 'govuk-heading-l'}>{title}</Heading>
      )}
      {title === t('CLAIMS_IN_PROGRESS') && (<WarningText iconFallbackText={t('GDS_INFO_WARNING')}>{t('EDSTART_PORTAL_WARNING_TEXT')}</WarningText>)}
      {claims.map(claimItem => (
        <React.Fragment key={claimItem.claimRef}>
          <Heading headingLevel={3} className='govuk-heading-m'>
            {t('CLAIM')}
            <span className='govuk-visually-hidden hmrc-a11y-hiddencopy'>
              {t('CREATED').toLocaleLowerCase()} {getFormattedDate(claimItem.dateCreated)}
            </span>
          </Heading>

          <SummaryList.Root key={claimItem.claimRef}>
            <SummaryList.Row>
              <SummaryList.Term>{t('CREATED_DATE')}</SummaryList.Term>
              <SummaryList.Value>{getFormattedDate(claimItem.dateCreated)}</SummaryList.Value>
            </SummaryList.Row>

            <SummaryList.Row>
              <SummaryList.Term>{t('LAST_SAVED')}</SummaryList.Term>
              <SummaryList.Value>{getFormattedDate(claimItem.dateUpdated)}</SummaryList.Value>
            </SummaryList.Row>

            {claimItem.childrenAdded &&
              claimItem.children.map((child, index) => (
                <SummaryList.Row key={`${claimItem.claimRef}-${index}`}>
                  <SummaryList.Term>{`${t('CHILD')} ${index + 1}`}</SummaryList.Term>

                  <SummaryList.Value>
                    <>
                      {child.firstName} {child.lastName}
                      {child.dob && (
                        <>
                          <br />
                          {`${t('BORN_ON')} ${formatDate(child.dob)}`}
                        </>
                      )}
                    </>
                  </SummaryList.Value>
                </SummaryList.Row>
              ))}
          </SummaryList.Root>
          {claimItem.actionButton}
        </React.Fragment>
      ))}
    </>
  );
}

ClaimsList.propTypes = {
  thePConn: PropTypes.object,
  data: PropTypes.array,
  title: PropTypes.string,
  rowClickAction: PropTypes.oneOf(['OpenCase', 'OpenAssignment']),
  buttonContent: PropTypes.string
};
