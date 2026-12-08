import React, { useState, useEffect } from 'react';
import setPageTitle from '../../../helpers/setPageTitleHelpers';
import { Heading } from 'hmrc-gds-react-components';

export default function DetailsHeader({ label }) {
  const [title, setTitle] = useState(() =>
    PCore.getLocaleUtils().getLocaleValue(label, 'Assignment')
  );

  useEffect(() => {


    const resetTitle = () => {
      setTitle(PCore.getLocaleUtils().getLocaleValue(label, 'Assignment'));
      setPageTitle();
    };

    // Set title on mount and when label changes
    resetTitle();

  }, [label]);

  return <Heading className="govuk-heading-l" headingLevel={1}>{title}</Heading>;
}
