/**
 * Staging Environment API Configuration
 */

const BASE_URL = "https://ipcastaging.nuron.io";

const staging = {
  baseUrl: BASE_URL,
  datasetManagementUrl: `${BASE_URL}/dataset`,
  userManagementUrl: `${BASE_URL}/user`,
  externalApiUrl: `${BASE_URL}/eapis`,
  tenantManagementUrl: `${BASE_URL}/tenant`,
  documentManagementUrl: `${BASE_URL}/docs`,
  informationRetrievalUrl: `${BASE_URL}/info`,
  dataAnalysisAutomationUrl: `${BASE_URL}/dataautomation`,
  virtualDesignUrl: `${BASE_URL}/vde`,
  customBotControllerUrl: `${BASE_URL}/bots`,
  bingWebSearchUrl: `${BASE_URL}/eapis`,
  brandAutomationUrl: `${BASE_URL}/brandauto`,
  nsReportingModuleUrl: `${BASE_URL}/reporting`,
  loginModuleUrl: `${BASE_URL}/auth`,
  reportingAutomationUrl: `${BASE_URL}/reportauto`,
  imageJUrl: "https://imageanalysis.nuron.io:4023",
  dataImporterUrl: `${BASE_URL}:4024`,
  autoMlUrl: "https://ml.nuron.io:4000/v1",
  predictMlUrl: "https://ml.nuron.io:4001",
  textExtractionUrl: "https://ml.nuron.io:5003",
  nuronQandAUrl: "https://ml.nuron.io:5005/v1",
  bprModuleUrl: `${BASE_URL}/bpr`,
  gmpProJsonUrl: `${BASE_URL}/gmp_pro_json`,
  bprDocxProcessingUrl: `${BASE_URL}/bpr_word_processing`,
  dataExtractorUrl: `${BASE_URL}/dataextractor`,
  nuronnseUrl: `${BASE_URL}/nuron-nse`,
};

export default staging;