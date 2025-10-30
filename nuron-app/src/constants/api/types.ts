export interface ApiConfigType {
  baseUrl: string;
  datasetManagementUrl: string;
  userManagementUrl: string;
  externalApiUrl: string;
  tenantManagementUrl: string;
  documentManagementUrl: string;
  informationRetrievalUrl: string;
  dataAnalysisAutomationUrl: string;
  virtualDesignUrl: string;
  customBotControllerUrl: string;
  bingWebSearchUrl: string;
  brandAutomationUrl: string;
  nsReportingModuleUrl: string;
  loginModuleUrl: string;
  reportingAutomationUrl: string;
  imageJUrl: string;
  dataImporterUrl: string;
  autoMlUrl: string;
  predictMlUrl: string;
  textExtractionUrl: string;
  nuronQandAUrl: string;
  bprModuleUrl: string;
  gmpProJsonUrl: string;
  bprDocxProcessingUrl: string;
  dataExtractorUrl: string;
  nuronnseUrl: string;
  // Add endpoints if needed:
  endpoints: { [key: string]: string };
}