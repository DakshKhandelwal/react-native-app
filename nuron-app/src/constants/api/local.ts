/**
 * Local Development Environment API Configuration
 */

const BASE_URL = "http://localhost";

const local = {
  baseUrl: BASE_URL,
  datasetManagementUrl: `${BASE_URL}:4003`,
  userManagementUrl: `${BASE_URL}:4001`,
  externalApiUrl: `${BASE_URL}:4005`,
  tenantManagementUrl: `${BASE_URL}:4002`,
  documentManagementUrl: `${BASE_URL}:4004`,
  informationRetrievalUrl: `${BASE_URL}:4006`,
  dataAnalysisAutomationUrl: `${BASE_URL}:4020`,
  virtualDesignUrl: `${BASE_URL}:4008`,
  customBotControllerUrl: `${BASE_URL}:4007`,
  bingWebSearchUrl: `${BASE_URL}:4005`,
  brandAutomationUrl: `${BASE_URL}:4010`,
  nsReportingModuleUrl: `${BASE_URL}:4016`,
  loginModuleUrl: `${BASE_URL}:4018`,
  reportingAutomationUrl: `${BASE_URL}:4015`,
  imageJUrl: "http://localhost:4023",
  dataImporterUrl: `${BASE_URL}:4024`,
  autoMlUrl: "http://localhost:5000/v1",
  predictMlUrl: "http://localhost:5001",
  textExtractionUrl: "http://localhost:5003",
  nuronQandAUrl: "http://localhost:5005/v1",
  bprModuleUrl: `${BASE_URL}/bpr`,
  gmpProJsonUrl: `${BASE_URL}/gmp_pro_json`,
  bprDocxProcessingUrl: `${BASE_URL}/bpr_word_processing`,
  dataExtractorUrl: `${BASE_URL}/dataextractor`,
  nuronnseUrl: `${BASE_URL}/nuron-nse`,
};

export default local;