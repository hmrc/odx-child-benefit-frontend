import ConfirmationPage from './ConfirmationPage';
import { cleanup, render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { I18nextProvider, useTranslation } from 'react-i18next';
import { renderHook } from '@testing-library/react';
import { act } from 'react';
import useHMRCExternalLinks from '../../components/helpers/hooks/HMRCExternalLinks';
import { mockGetSdkConfigWithBasepath } from '../../../tests/mocks/getSdkConfigMock';

jest.mock('@pega/auth/lib/sdk-auth-manager', () => ({
  getSdkConfig: jest.fn()
}));

describe('should render', () => {
  let t;
  const mockGetPageDataAsync = jest.fn();
  const mock_D_DocumentContent = {
    DocumentContentHTML:
      "\n<div  class='sectionDivStyle  ' style='' id='RULE_KEY' node_type='MAIN_RULE' node_name='DocumentContainer' data-node-id='DocumentContainer' version='1' objclass='Rule-HTML-Section'  pyclassname='@baseclass' readonly='false'  expandRL='' uniqueID='SID1757348603220' ><div class='layout layout-none'><div section_index='3' class=' layout-body'><div class='rdlWrapperDiv'><div bSimpleLayout='true' data-repeat-source= 'D_DocumentContentSectionListInContext_pa406491943024771pz.pxResults'    class=' flex content   layout-content-default content-default  '  data-refresh=\"true\" data-methodName='simpleLayout_3' data-rowmethodname='GetRDLRow_1' RWP=\".pxResults\" RW=\"D_DocumentContentSectionListInContext_pa406491943024771pz.pxResults AddDelete\"  ><div  style=''  class='content-item content-sub_section item-1   flex flex-row ' NAME='BASE_REF' BASE_REF='D_DocumentContentSectionListInContext_pa406491943024771pz.pxResults(1)'    STRING_TYPE='sub_section' RESERVE_SPACE='false'><div  class='sectionDivStyle  ' style='' id='RULE_KEY' node_type='MAIN_RULE' node_name='SectionContainer' data-node-id='SectionContainer' version='1' objclass='Rule-HTML-Section'  pyclassname='DCE-Data-Content-Section' readonly='false'  NAME='BASE_REF' BASE_REF='' expandRL='true' INDEX='1' uniqueID='SID1757348603260' ><div class='layout layout-none'><div section_index='1' class=' layout-body'><div class='rdlWrapperDiv'><div bSimpleLayout='true' data-repeat-source= 'D_DocumentContentParagraphListInContext_pa406491972953028pz.pxResults'    class=' flex content   layout-content-default content-default  '  data-refresh=\"true\" data-methodName='simpleLayout_1' data-rowmethodname='GetRDLRow_1' RWP=\".pxResults\" RW=\"D_DocumentContentParagraphListInContext_pa406491972953028pz.pxResults AddDelete\"  ><div  style=''  class='content-item content-sub_section item-1   flex flex-row ' NAME='BASE_REF' BASE_REF='D_DocumentContentParagraphListInContext_pa406491972953028pz.pxResults(1)'    STRING_TYPE='sub_section' RESERVE_SPACE='false'><div  class='sectionDivStyle  ' style='' id='RULE_KEY' node_type='MAIN_RULE' node_name='ParagraphContainer' data-node-id='ParagraphContainer' version='1' objclass='Rule-HTML-Section'  pyclassname='@baseclass' readonly='false'  NAME='BASE_REF' BASE_REF='pyWorkPage' expandRL='true' INDEX='1' uniqueID='SID1757348603274' ><div class='layout layout-none'><div section_index='1' class=' layout-body clearfix'><div bSimpleLayout='true'  class='flex  content  layout-content-stacked content-stacked content-items-maxwidth'    ><div  style=''  class='content-item content-label item-1 remove-left-spacing remove-right-spacing   dataLabelWrite flex flex-row '  STRING_TYPE='label' RESERVE_SPACE='false'><p class=\"govuk-body\" >\nYou need to post: <br />\n<ul class=\"govuk-list govuk-list--bullet\">\n\n\n   \n\t\n \n\n\t\n\n\n\n</ul>\n</p></div></div></div></div></div></div></div></div></div></div></div></div><div  style=''  class='content-item content-sub_section item-2   flex flex-row ' NAME='BASE_REF' BASE_REF='D_DocumentContentSectionListInContext_pa406491943024771pz.pxResults(2)'    STRING_TYPE='sub_section' RESERVE_SPACE='false'><div  class='sectionDivStyle  ' style='' id='RULE_KEY' node_type='MAIN_RULE' node_name='SectionContainer' data-node-id='SectionContainer' version='1' objclass='Rule-HTML-Section'  pyclassname='DCE-Data-Content-Section' readonly='false'  NAME='BASE_REF' BASE_REF='' expandRL='true' INDEX='2' uniqueID='SID1757348603275' ><div class='layout layout-none'><div section_index='1' class=' layout-body'><div class='rdlWrapperDiv'><div bSimpleLayout='true' data-repeat-source= 'D_DocumentContentParagraphListInContext_pa406491988506825pz.pxResults'    class=' flex content   layout-content-default content-default  '  data-refresh=\"true\" data-methodName='simpleLayout_1' data-rowmethodname='GetRDLRow_1' RWP=\".pxResults\" RW=\"D_DocumentContentParagraphListInContext_pa406491988506825pz.pxResults AddDelete\"  ><div  style=''  class='content-item content-sub_section item-1   flex flex-row ' NAME='BASE_REF' BASE_REF='D_DocumentContentParagraphListInContext_pa406491988506825pz.pxResults(1)'    STRING_TYPE='sub_section' RESERVE_SPACE='false'><div  class='sectionDivStyle  ' style='' id='RULE_KEY' node_type='MAIN_RULE' node_name='ParagraphContainer' data-node-id='ParagraphContainer' version='1' objclass='Rule-HTML-Section'  pyclassname='@baseclass' readonly='false'  NAME='BASE_REF' BASE_REF='pyWorkPage' expandRL='true' INDEX='1' uniqueID='SID1757348603281' ><div class='layout layout-none'><div section_index='1' class=' layout-body clearfix'><div bSimpleLayout='true'  class='flex  content  layout-content-stacked content-stacked content-items-maxwidth'    ><div  style=''  class='content-item content-label item-1 remove-left-spacing remove-right-spacing   dataLabelWrite flex flex-row '  STRING_TYPE='label' RESERVE_SPACE='false'>\n<div data-ninopresent=\"true\" style=\"display:none\">&nbsp;</div>\n \n\n</div></div></div></div></div></div></div></div></div></div></div></div></div></div></div></div></div>\n",
    pzLoadTime: 'September 8, 2025 at 4:23:23 PM GMT',
    pzPageNameHash: '_pa406491913608224pz'
  };

  const mock_D_DocumentContent_bornabroad = {
    DocumentContentHTML:
      "\n<div  class='sectionDivStyle  ' style='' id='RULE_KEY' node_type='MAIN_RULE' node_name='DocumentContainer' data-bornabroad='true' data-node-id='DocumentContainer' version='1' objclass='Rule-HTML-Section'  pyclassname='@baseclass' readonly='false'  expandRL='' uniqueID='SID1757348603220' ><div class='layout layout-none'><div section_index='3' class=' layout-body'><div class='rdlWrapperDiv'><div bSimpleLayout='true' data-repeat-source= 'D_DocumentContentSectionListInContext_pa406491943024771pz.pxResults'    class=' flex content   layout-content-default content-default  '  data-refresh=\"true\" data-methodName='simpleLayout_3' data-rowmethodname='GetRDLRow_1' RWP=\".pxResults\" RW=\"D_DocumentContentSectionListInContext_pa406491943024771pz.pxResults AddDelete\"  ><div  style=''  class='content-item content-sub_section item-1   flex flex-row ' NAME='BASE_REF' BASE_REF='D_DocumentContentSectionListInContext_pa406491943024771pz.pxResults(1)'    STRING_TYPE='sub_section' RESERVE_SPACE='false'><div  class='sectionDivStyle  ' style='' id='RULE_KEY' node_type='MAIN_RULE' node_name='SectionContainer' data-node-id='SectionContainer' version='1' objclass='Rule-HTML-Section'  pyclassname='DCE-Data-Content-Section' readonly='false'  NAME='BASE_REF' BASE_REF='' expandRL='true' INDEX='1' uniqueID='SID1757348603260' ><div class='layout layout-none'><div section_index='1' class=' layout-body'><div class='rdlWrapperDiv'><div bSimpleLayout='true' data-repeat-source= 'D_DocumentContentParagraphListInContext_pa406491972953028pz.pxResults'    class=' flex content   layout-content-default content-default  '  data-refresh=\"true\" data-methodName='simpleLayout_1' data-rowmethodname='GetRDLRow_1' RWP=\".pxResults\" RW=\"D_DocumentContentParagraphListInContext_pa406491972953028pz.pxResults AddDelete\"  ><div  style=''  class='content-item content-sub_section item-1   flex flex-row ' NAME='BASE_REF' BASE_REF='D_DocumentContentParagraphListInContext_pa406491972953028pz.pxResults(1)'    STRING_TYPE='sub_section' RESERVE_SPACE='false'><div  class='sectionDivStyle  ' style='' id='RULE_KEY' node_type='MAIN_RULE' node_name='ParagraphContainer' data-node-id='ParagraphContainer' version='1' objclass='Rule-HTML-Section'  pyclassname='@baseclass' readonly='false'  NAME='BASE_REF' BASE_REF='pyWorkPage' expandRL='true' INDEX='1' uniqueID='SID1757348603274' ><div class='layout layout-none'><div section_index='1' class=' layout-body clearfix'><div bSimpleLayout='true'  class='flex  content  layout-content-stacked content-stacked content-items-maxwidth'    ><div  style=''  class='content-item content-label item-1 remove-left-spacing remove-right-spacing   dataLabelWrite flex flex-row '  STRING_TYPE='label' RESERVE_SPACE='false'><p class=\"govuk-body\" >\nYou need to post: <br />\n<ul class=\"govuk-list govuk-list--bullet\">\n\n\n   \n\t\n \n\n\t\n\n\n\n</ul>\n</p></div></div></div></div></div></div></div></div></div></div></div></div><div  style=''  class='content-item content-sub_section item-2   flex flex-row ' NAME='BASE_REF' BASE_REF='D_DocumentContentSectionListInContext_pa406491943024771pz.pxResults(2)'    STRING_TYPE='sub_section' RESERVE_SPACE='false'><div  class='sectionDivStyle  ' style='' id='RULE_KEY' node_type='MAIN_RULE' node_name='SectionContainer' data-node-id='SectionContainer' version='1' objclass='Rule-HTML-Section'  pyclassname='DCE-Data-Content-Section' readonly='false'  NAME='BASE_REF' BASE_REF='' expandRL='true' INDEX='2' uniqueID='SID1757348603275' ><div class='layout layout-none'><div section_index='1' class=' layout-body'><div class='rdlWrapperDiv'><div bSimpleLayout='true' data-repeat-source= 'D_DocumentContentParagraphListInContext_pa406491988506825pz.pxResults'    class=' flex content   layout-content-default content-default  '  data-refresh=\"true\" data-methodName='simpleLayout_1' data-rowmethodname='GetRDLRow_1' RWP=\".pxResults\" RW=\"D_DocumentContentParagraphListInContext_pa406491988506825pz.pxResults AddDelete\"  ><div  style=''  class='content-item content-sub_section item-1   flex flex-row ' NAME='BASE_REF' BASE_REF='D_DocumentContentParagraphListInContext_pa406491988506825pz.pxResults(1)'    STRING_TYPE='sub_section' RESERVE_SPACE='false'><div  class='sectionDivStyle  ' style='' id='RULE_KEY' node_type='MAIN_RULE' node_name='ParagraphContainer' data-node-id='ParagraphContainer' version='1' objclass='Rule-HTML-Section'  pyclassname='@baseclass' readonly='false'  NAME='BASE_REF' BASE_REF='pyWorkPage' expandRL='true' INDEX='1' uniqueID='SID1757348603281' ><div class='layout layout-none'><div section_index='1' class=' layout-body clearfix'><div bSimpleLayout='true'  class='flex  content  layout-content-stacked content-stacked content-items-maxwidth'    ><div  style=''  class='content-item content-label item-1 remove-left-spacing remove-right-spacing   dataLabelWrite flex flex-row '  STRING_TYPE='label' RESERVE_SPACE='false'>\n<div data-ninopresent=\"true\" style=\"display:none\">&nbsp;</div>\n \n\n</div></div></div></div></div></div></div></div></div></div></div></div></div></div></div></div></div>\n",
    pzLoadTime: 'September 8, 2025 at 4:23:23 PM GMT',
    pzPageNameHash: '_pa406491913608224pz'
  };

  const mock_D_DocumentContent_adopted = {
    DocumentContentHTML:
      "\n<div  class='sectionDivStyle  ' style='' id='RULE_KEY' node_type='MAIN_RULE' node_name='DocumentContainer' data-adopted='true' data-node-id='DocumentContainer' version='1' objclass='Rule-HTML-Section'  pyclassname='@baseclass' readonly='false'  expandRL='' uniqueID='SID1757348603220' ><div class='layout layout-none'><div section_index='3' class=' layout-body'><div class='rdlWrapperDiv'><div bSimpleLayout='true' data-repeat-source= 'D_DocumentContentSectionListInContext_pa406491943024771pz.pxResults'    class=' flex content   layout-content-default content-default  '  data-refresh=\"true\" data-methodName='simpleLayout_3' data-rowmethodname='GetRDLRow_1' RWP=\".pxResults\" RW=\"D_DocumentContentSectionListInContext_pa406491943024771pz.pxResults AddDelete\"  ><div  style=''  class='content-item content-sub_section item-1   flex flex-row ' NAME='BASE_REF' BASE_REF='D_DocumentContentSectionListInContext_pa406491943024771pz.pxResults(1)'    STRING_TYPE='sub_section' RESERVE_SPACE='false'><div  class='sectionDivStyle  ' style='' id='RULE_KEY' node_type='MAIN_RULE' node_name='SectionContainer' data-node-id='SectionContainer' version='1' objclass='Rule-HTML-Section'  pyclassname='DCE-Data-Content-Section' readonly='false'  NAME='BASE_REF' BASE_REF='' expandRL='true' INDEX='1' uniqueID='SID1757348603260' ><div class='layout layout-none'><div section_index='1' class=' layout-body'><div class='rdlWrapperDiv'><div bSimpleLayout='true' data-repeat-source= 'D_DocumentContentParagraphListInContext_pa406491972953028pz.pxResults'    class=' flex content   layout-content-default content-default  '  data-refresh=\"true\" data-methodName='simpleLayout_1' data-rowmethodname='GetRDLRow_1' RWP=\".pxResults\" RW=\"D_DocumentContentParagraphListInContext_pa406491972953028pz.pxResults AddDelete\"  ><div  style=''  class='content-item content-sub_section item-1   flex flex-row ' NAME='BASE_REF' BASE_REF='D_DocumentContentParagraphListInContext_pa406491972953028pz.pxResults(1)'    STRING_TYPE='sub_section' RESERVE_SPACE='false'><div  class='sectionDivStyle  ' style='' id='RULE_KEY' node_type='MAIN_RULE' node_name='ParagraphContainer' data-node-id='ParagraphContainer' version='1' objclass='Rule-HTML-Section'  pyclassname='@baseclass' readonly='false'  NAME='BASE_REF' BASE_REF='pyWorkPage' expandRL='true' INDEX='1' uniqueID='SID1757348603274' ><div class='layout layout-none'><div section_index='1' class=' layout-body clearfix'><div bSimpleLayout='true'  class='flex  content  layout-content-stacked content-stacked content-items-maxwidth'    ><div  style=''  class='content-item content-label item-1 remove-left-spacing remove-right-spacing   dataLabelWrite flex flex-row '  STRING_TYPE='label' RESERVE_SPACE='false'><p class=\"govuk-body\" >\nYou need to post: <br />\n<ul class=\"govuk-list govuk-list--bullet\">\n\n\n   \n\t\n \n\n\t\n\n\n\n</ul>\n</p></div></div></div></div></div></div></div></div></div></div></div></div><div  style=''  class='content-item content-sub_section item-2   flex flex-row ' NAME='BASE_REF' BASE_REF='D_DocumentContentSectionListInContext_pa406491943024771pz.pxResults(2)'    STRING_TYPE='sub_section' RESERVE_SPACE='false'><div  class='sectionDivStyle  ' style='' id='RULE_KEY' node_type='MAIN_RULE' node_name='SectionContainer' data-node-id='SectionContainer' version='1' objclass='Rule-HTML-Section'  pyclassname='DCE-Data-Content-Section' readonly='false'  NAME='BASE_REF' BASE_REF='' expandRL='true' INDEX='2' uniqueID='SID1757348603275' ><div class='layout layout-none'><div section_index='1' class=' layout-body'><div class='rdlWrapperDiv'><div bSimpleLayout='true' data-repeat-source= 'D_DocumentContentParagraphListInContext_pa406491988506825pz.pxResults'    class=' flex content   layout-content-default content-default  '  data-refresh=\"true\" data-methodName='simpleLayout_1' data-rowmethodname='GetRDLRow_1' RWP=\".pxResults\" RW=\"D_DocumentContentParagraphListInContext_pa406491988506825pz.pxResults AddDelete\"  ><div  style=''  class='content-item content-sub_section item-1   flex flex-row ' NAME='BASE_REF' BASE_REF='D_DocumentContentParagraphListInContext_pa406491988506825pz.pxResults(1)'    STRING_TYPE='sub_section' RESERVE_SPACE='false'><div  class='sectionDivStyle  ' style='' id='RULE_KEY' node_type='MAIN_RULE' node_name='ParagraphContainer' data-node-id='ParagraphContainer' version='1' objclass='Rule-HTML-Section'  pyclassname='@baseclass' readonly='false'  NAME='BASE_REF' BASE_REF='pyWorkPage' expandRL='true' INDEX='1' uniqueID='SID1757348603281' ><div class='layout layout-none'><div section_index='1' class=' layout-body clearfix'><div bSimpleLayout='true'  class='flex  content  layout-content-stacked content-stacked content-items-maxwidth'    ><div  style=''  class='content-item content-label item-1 remove-left-spacing remove-right-spacing   dataLabelWrite flex flex-row '  STRING_TYPE='label' RESERVE_SPACE='false'>\n<div data-ninopresent=\"true\" style=\"display:none\">&nbsp;</div>\n \n\n</div></div></div></div></div></div></div></div></div></div></div></div></div></div></div></div></div>\n",
    pzLoadTime: 'September 8, 2025 at 4:23:23 PM GMT',
    pzPageNameHash: '_pa406491913608224pz'
  };

  afterEach(cleanup);

  beforeEach(async () => {
    mockGetSdkConfigWithBasepath();
    t = renderHook(() => useTranslation());
    const { result } = renderHook(() => useHMRCExternalLinks());

    await act(async () => {
      t.result.current.i18n.changeLanguage('en');
      result.current.referrerURL = 'https://www.staging.tax.service.gov.uk/';
      result.current.hmrcURL = 'https://www.staging.tax.service.gov.uk/';
    });

    (window as any).PCore = {
      getDataPageUtils: jest.fn(() => ({
        getPageDataAsync: mockGetPageDataAsync
      })),
      getPubSubUtils: jest.fn(() => ({
        publish: jest.fn()
      })),
      getEnvironmentInfo: jest.fn().mockReturnValue({
        locale: 'en'
      }),
      getContainerUtils: jest.fn(() => ({
        getActiveContainerItemContext: jest.fn(() => ({
          getCaseInfo: jest.fn(() => ({
            caseType: 'TestCaseType'
          }))
        })),
        getActiveContainerItemName: jest.fn(() => 'TestContainerItem'),
        closeContainerItem: jest.fn()
      }))
    };
  });

  it('"Auth born UK ConfirmationPage" content with the get name change instructions in English.', async () => {
    let asFragment;
    mockGetPageDataAsync.mockResolvedValue(mock_D_DocumentContent);

    await act(async () => {
      const component = render(
        <I18nextProvider i18n={t.result.current.i18n}>
          <ConfirmationPage caseId='HMRC-CHB-WORK C-1020063' isUnAuth={false} />
        </I18nextProvider>
      );
      asFragment = component.asFragment;
    });

    expect(asFragment()).toMatchSnapshot();
  });

  it('"Auth born UK ConfirmationPage" content with the get name change instructions in Welsh.', async () => {
    let asFragment;
    mockGetPageDataAsync.mockResolvedValue(mock_D_DocumentContent);

    await act(async () => {
      t.result.current.i18n.changeLanguage('cy');

      const component = render(
        <I18nextProvider i18n={t.result.current.i18n}>
          <ConfirmationPage caseId='HMRC-CHB-WORK C-1020063' isUnAuth={false} />
        </I18nextProvider>
      );
      asFragment = component.asFragment;
    });

    expect(asFragment()).toMatchSnapshot();
  });

  it('"Auth born abroad ConfirmationPage" content with the get name change instructions in English.', async () => {
    let asFragment;
    mockGetPageDataAsync.mockResolvedValue(mock_D_DocumentContent_bornabroad);

    await act(async () => {
      const component = render(
        <I18nextProvider i18n={t.result.current.i18n}>
          <ConfirmationPage caseId='HMRC-CHB-WORK C-1020063' isUnAuth={false} />
        </I18nextProvider>
      );
      asFragment = component.asFragment;
    });

    expect(asFragment()).toMatchSnapshot();
  });

  it('"Auth adopted child ConfirmationPage" content with the get name change instructions in English.', async () => {
    let asFragment;
    mockGetPageDataAsync.mockResolvedValue(mock_D_DocumentContent_adopted);

    await act(async () => {
      const component = render(
        <I18nextProvider i18n={t.result.current.i18n}>
          <ConfirmationPage caseId='HMRC-CHB-WORK C-1020063' isUnAuth={false} />
        </I18nextProvider>
      );
      asFragment = component.asFragment;
    });

    expect(asFragment()).toMatchSnapshot();
  });

  it('"UnAuth born UK ConfirmationPage" should not contain the get name change instructions.', async () => {
    let asFragment;
    mockGetPageDataAsync.mockResolvedValue(mock_D_DocumentContent);

    await act(async () => {
      const component = render(
        <I18nextProvider i18n={t.result.current.i18n}>
          <ConfirmationPage caseId='HMRC-CHB-WORK C-1020063' isUnAuth />
        </I18nextProvider>
      );
      asFragment = component.asFragment;
    });

    expect(asFragment()).toMatchSnapshot();
  });

  it('"UnAuth born abroad ConfirmationPage" should not contain the get name change instructions.', async () => {
    let asFragment;
    mockGetPageDataAsync.mockResolvedValue(mock_D_DocumentContent_bornabroad);

    await act(async () => {
      const component = render(
        <I18nextProvider i18n={t.result.current.i18n}>
          <ConfirmationPage caseId='HMRC-CHB-WORK C-1020063' isUnAuth />
        </I18nextProvider>
      );
      asFragment = component.asFragment;
    });

    expect(asFragment()).toMatchSnapshot();
  });

  it('"UnAuth adopted child ConfirmationPage" should not contain the get name change instructions.', async () => {
    let asFragment;
    mockGetPageDataAsync.mockResolvedValue(mock_D_DocumentContent_adopted);

    await act(async () => {
      const component = render(
        <I18nextProvider i18n={t.result.current.i18n}>
          <ConfirmationPage caseId='HMRC-CHB-WORK C-1020063' isUnAuth />
        </I18nextProvider>
      );
      asFragment = component.asFragment;
    });

    expect(asFragment()).toMatchSnapshot();
  });

  it('"Auth hicbic born abroad ConfirmationPage" should not contain the get name change instructions.', async () => {
    let asFragment;
    mockGetPageDataAsync.mockResolvedValue(mock_D_DocumentContent_bornabroad);

    await act(async () => {
      const component = render(
        <I18nextProvider i18n={t.result.current.i18n}>
          <ConfirmationPage
            caseId='HMRC-CHB-WORK C-1020063'
            caseStatus='Submited'
            isUnAuth={false}
          />
        </I18nextProvider>
      );
      asFragment = component.asFragment;
    });

    expect(asFragment()).toMatchSnapshot();
  });
});
