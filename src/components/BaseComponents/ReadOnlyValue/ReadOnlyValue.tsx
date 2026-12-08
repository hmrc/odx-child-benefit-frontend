import React from 'react';
import PropTypes from 'prop-types';
import { SummaryList } from 'hmrc-gds-react-components';

interface ReadOnlyValueProps {
  label: string;
  value: string;
}

export default function ReadOnlyValue(props: ReadOnlyValueProps) {
  const { label, value } = props;

  return (
    <SummaryList.Root>
      <SummaryList.Row>
        <SummaryList.Term>{label}</SummaryList.Term>

        <SummaryList.Value>{value}</SummaryList.Value>
      </SummaryList.Row>
    </SummaryList.Root>
  );
}

ReadOnlyValue.propTypes = {
  value: PropTypes.string
};
