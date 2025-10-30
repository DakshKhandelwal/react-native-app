import { ApiConfigType } from './types';
import demo from './demo';
import local from './local';
import production from './production';
import staging from './staging';

// Common endpoints
const endpoints = {
  login: '/loginAction',
  getBatchData: '/getBatchData',
  onlyPdfUpload: '/onlyPdfUpload',
  healthCheck: '/healthcheck',
};

// You can use process.env or Expo Constants to select the environment
const ENV = process.env.EXPO_PUBLIC_ENV || 'staging';

let ApiConfig: ApiConfigType;
switch (ENV) {
  case 'demo':
    ApiConfig = { ...demo, endpoints };
    break;
  case 'local':
    ApiConfig = { ...local, endpoints };
    break;
  case 'staging':
    ApiConfig = { ...staging, endpoints };
    break;
  default:
    ApiConfig = { ...production, endpoints };
}

export default ApiConfig;