import React, { useEffect, useState } from 'react';
import { SummaryList } from 'hmrc-gds-react-components';

export default function ReadOnlyDisplay(props: { label: string; value: string | string[]; name?: string; emptyValue?: string; }) {
  const COMMA_DELIMITED_FIELD = 'CSV';
  const { label, value, name, emptyValue } = props;

  const [formattedValue, setFormattedValue] = useState<string | string[]>(value);
  let isCSV = false;

  if (name && name.includes(COMMA_DELIMITED_FIELD) && value.includes(',')) {
    isCSV = true;
  }

  useEffect(() => {
    if (name && name.includes(COMMA_DELIMITED_FIELD) && value.includes(',') && typeof value === 'string') {
      const formatValue: string[] = value.split(',').map((item: string) => item.trim());
      setFormattedValue(formatValue);
    }
  }, []);

  const normalisedValue = Array.isArray(value) ? value.join(', ') : value;

  return (
    <SummaryList.Row data-empty-value={emptyValue} data-is-csv={String(isCSV)}>
      <SummaryList.Term>{label}</SummaryList.Term>
      <SummaryList.Value>
        {Array.isArray(formattedValue) ? (
          <>
            {formattedValue?.map(item => (
              <React.Fragment key={item}>
                {item}
                <br />
              </React.Fragment>
            ))}
          </>
        ) : (
          (isCSV && formattedValue) || PCore.getLocaleUtils().getLocaleValue(normalisedValue, 'Messages')
        )}
      </SummaryList.Value>
    </SummaryList.Row>
  );
}
