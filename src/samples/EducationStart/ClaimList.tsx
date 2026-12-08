import React from 'react';
import { scrollToTop, getServiceShutteredStatus } from '../../components/helpers/utils';
import { useTranslation } from 'react-i18next';
import useDateTimeFormatter from '../../components/helpers/hooks/useDateTimeFormatter';
import C11nEnv from '@pega/pcore-pconnect-typedefs/interpreter/c11n-env';
import { DecisionNoticeType } from './EducationStartType';
import { SummaryCard, WarningText, Heading } from 'hmrc-gds-react-components';

declare const PCore: any;

interface ChildType {
  firstName?: string;
  lastName?: string;
  dob?: string;
}

interface RowDetailsType {
  pzInsKey: string;
  pyAssignmentID: string;
  [key: string]: any;
}

interface ClaimItemType {
  claimRef: string;
  dateCreated: string;
  dateUpdated?: string;
  actionButton: 'CONTINUE_REQUEST' | 'VIEW_REQUEST';
  viewDecisionNotice?: boolean;
  rowDetails: RowDetailsType;
  operatorId?: string;
  children: ChildType[];
}

type CasesType = ClaimItemType[];

interface ClaimsListProps {
  thePConn?: C11nEnv;
  cases: CasesType;
  title: string;
  fieldType?: string;
  rowClickAction?: 'OpenCase' | 'OpenAssignment';
  setShowLandingPage?: (show: boolean) => void;
  setShutterServicePage?: (status: boolean) => void;
  setShowDecisionNotice?: (decisionNotice: DecisionNoticeType) => void;
}

type CaseDataItemType = {
  FieldValue: string; // extensionDate or childName as string always
};

type UserDetailsResponseType = {
  data: CaseDataItemType[];
};

export default function ClaimsList(props: ClaimsListProps) {
  const { thePConn, cases, title, rowClickAction, setShutterServicePage, setShowLandingPage, setShowDecisionNotice } = props;
  const { t } = useTranslation();
  const { formatDate, getFormattedDate } = useDateTimeFormatter();
  const containerManger = thePConn?.getContainerManager();

  function handleViewDecisionNotice(e: React.MouseEvent<HTMLAnchorElement>, currentCaseId: string, operatorId: string) {
    e.preventDefault();

    const options = {
      invalidateCache: true
    };

    try {
      PCore.getDataPageUtils()
        .getDataAsync(
          'D_GetCaseData',
          'root',
          {
            CaseID: currentCaseId,
            OperatorID: operatorId,
            Action: 'EdStartDecisionNotice'
          },
          {},
          {},
          options
        )
        .then((userDetails: UserDetailsResponseType) => {
          setShowDecisionNotice({
            showPage: true,
            extensionDate: userDetails?.data?.[1]?.FieldValue,
            childName: userDetails?.data?.[0]?.FieldValue
          });
        })
        .catch((error: Error) => {
          console.error('Error in D_GetCaseData:', error);
        })
        .finally(() => {
          console.log('D_GetCaseData call completed');
        });
    } catch (err) {
      console.error('Unexpected error with D_GetCaseData:', err);
    }
  }

  const resetContainer = () => {
    const context = PCore.getContainerUtils().getActiveContainerItemName(`${PCore.getConstants().APP.APP}/primary`);
    containerManger?.resetContainers({
      context: 'app',
      name: 'primary',
      containerItemID: context
    });
  };

  function openPegaPortalPage() {
    scrollToTop();
    setShowLandingPage(false);
  }

  async function _rowClick(e, row: any) {
    e.preventDefault();
    sessionStorage.setItem('assignmentFinishedFlag', 'false');
    const { pzInsKey, pyAssignmentID } = row;

    // const container = thePConn.getContainerName();
    const container = 'primary';

    const target = `${PCore.getConstants().APP.APP}/${container}`;

    sessionStorage.setItem('isComingFromPortal', 'true');
    sessionStorage.setItem('isEditMode', 'true');
    sessionStorage.removeItem('stepIDCYA');
    sessionStorage.setItem('isAnsSaved', 'true');

    if (rowClickAction === 'OpenAssignment') {
      resetContainer();
      const openAssignmentOptions = { containerName: container };

      PCore.getMashupApi()
        .openAssignment(pyAssignmentID, target, openAssignmentOptions)
        .then(() => {
          openPegaPortalPage();
        })
        .catch((err: Error) => console.log('Error : ', err));
    } else if (rowClickAction === 'OpenCase') {
      const status = await getServiceShutteredStatus();
      if (status) {
        setShutterServicePage(status);
      } else {
        PCore.getMashupApi()
          .openCase(pzInsKey, target, { pageName: 'SummaryClaim' })
          .then(() => {
            openPegaPortalPage();
          });
      }
    }
  }

  const claimHeading = (firstName: string, lastName: string) =>
    firstName && lastName ? `${t('EXTENSION_REQUESTS_FOR')} ${firstName} ${lastName}` : `${t('EXTENSION_REQUESTS')}`;

  function claimHiddenText(firstName, lastName, claimItem) {
    if (!firstName && !lastName) {
      return `${t('CREATED')} ${getFormattedDate(claimItem?.dateCreated)}`;
    }
  }

  function appendHiddenChildDetails(childName: string, claimItem, actionButton) {
    const getFormattedTimestamp = () => `${getFormattedDate(claimItem?.dateCreated)}`;

    return (
      <>
        {childName && childName !== 'null null' && actionButton === 'CONTINUE_REQUEST' ? (
          <span className='govuk-visually-hidden'>
            {t('FOR')} {childName} {t('CREATED').toLowerCase()} {getFormattedTimestamp()}
          </span>
        ) : null}

        {!childName || childName === 'null null' ? (
          <span className='govuk-visually-hidden'>
            {t('CREATED')} {getFormattedTimestamp()}
          </span>
        ) : null}

        {childName && actionButton === 'VIEW_REQUEST' ? (
          <span className='govuk-visually-hidden'>
            {t('FOR')} {childName} {t('SUBMITTED').toLowerCase()} {getFormattedTimestamp()}
          </span>
        ) : null}
      </>
    );
  }

  return (
    <>
      <Heading headingLevel={2} className={`govuk-heading-l ${title === t('SUBMITTED_REQUESTS') ? 'govuk-!-padding-top-4' : ''}`}>{title}</Heading>
      {title === t('SAVED_REQUEST') && (<WarningText iconFallbackText={t('GDS_INFO_WARNING')}>{t('EDSTART_PORTAL_WARNING_TEXT')}</WarningText>)}
      {cases.map(claimItem => (
        <>
          {claimItem.children.map(child => (
            <SummaryCard.Root key={claimItem.claimRef}>
              <SummaryCard.Header>
                <SummaryCard.Title>
                  <>
                    {claimHeading(child?.firstName, child?.lastName)}
                    {!child?.firstName && !child?.lastName ? (
                      <span className='govuk-visually-hidden'>{claimHiddenText(child?.firstName, child?.lastName, claimItem)}</span>
                    ) : null}
                  </>
                </SummaryCard.Title>
                <SummaryCard.HeaderActionsList>
                  <SummaryCard.HeaderActionsListItem>
                    <SummaryCard.HeaderActionLink href='#' onClick={e => _rowClick(e, claimItem.rowDetails)}>
                      {t(claimItem.actionButton)}{' '}
                      {appendHiddenChildDetails(`${child?.firstName} ${child?.lastName}`, claimItem, claimItem.actionButton)}
                    </SummaryCard.HeaderActionLink>
                  </SummaryCard.HeaderActionsListItem>
                  {claimItem.viewDecisionNotice && (
                    <SummaryCard.HeaderActionsListItem>
                      <SummaryCard.HeaderActionLink
                        href='#'
                        onClick={e => handleViewDecisionNotice(e, claimItem.rowDetails.pzInsKey, claimItem.operatorId)}
                      >
                        {t('VIEW_DECISION_NOTICE')}{' '}
                        {appendHiddenChildDetails(`${child?.firstName} ${child?.lastName}`, claimItem, claimItem.actionButton)}
                      </SummaryCard.HeaderActionLink>
                    </SummaryCard.HeaderActionsListItem>
                  )}
                </SummaryCard.HeaderActionsList>
              </SummaryCard.Header>

              <SummaryCard.Content>
                {child?.dob && (
                  <SummaryCard.Row>
                    <SummaryCard.Term>{t('DATE_OF_BIRTH')}</SummaryCard.Term>

                    <SummaryCard.Value>{formatDate(child?.dob)}</SummaryCard.Value>
                  </SummaryCard.Row>
                )}

                <SummaryCard.Row>
                  <SummaryCard.Term>{t('CREATED')}</SummaryCard.Term>

                  <SummaryCard.Value>{getFormattedDate(claimItem?.dateCreated)}</SummaryCard.Value>
                </SummaryCard.Row>

                <SummaryCard.Row>
                  <SummaryCard.Term>{t('LAST_SAVED')}</SummaryCard.Term>

                  <SummaryCard.Value>{getFormattedDate(claimItem.dateUpdated)}</SummaryCard.Value>
                </SummaryCard.Row>
              </SummaryCard.Content>
            </SummaryCard.Root>
          ))}
        </>
      ))}
    </>
  );
}
