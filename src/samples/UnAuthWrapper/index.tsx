import React from 'react';
import UnAuthJourney from '../UnAuthJourney';
import { edStartJourney, claimParameter, claimChBParameter } from '../../components/helpers/constants';

export const UnAuthEdStartWrapper = () => {
  return <UnAuthJourney
    casetype="HMRC-ChB-Work-EducationStart"
    journey="educationStart"
    serviceName={edStartJourney}
    serviceLink='education/start/ua'
    claimsListApi='D_ClaimantWorkAssignmentEdStartCases'
    operatorIdJourney=''
    cookieFooterParameter={claimParameter}
  />;
};

export const UnAuthClaimWrapper = () => {
  return <UnAuthJourney
    casetype="HMRC-ChB-Work-Claim"
    journey="claim"
    serviceName="CLAIM_CHILD_BENEFIT"
    serviceLink='ua'
    claimsListApi='D_ClaimantSubmittedChBCases'
    operatorIdJourney='Model_Unauth@ChB'
    cookieFooterParameter={claimChBParameter}
  />;
};
