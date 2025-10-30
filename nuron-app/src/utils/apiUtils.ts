import { Alert } from 'react-native';
import ApiConfig from '../constants/api';
import { ImageFile, ExtractedData } from './imageProcessing';

interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: string | null;
}

/**
 * Performs an API call with retry logic
 * @param url The API URL
 * @param options Fetch options
 * @param maxRetries Maximum number of retries
 * @returns A promise resolving to the API response
 */
export const fetchWithRetry = async (
  url: string, 
  options: RequestInit, 
  maxRetries: number = 2
): Promise<Response> => {
  let retryCount = 0;
  let success = false;
  let response: Response | null = null;
  let lastError: Error | null = null;
  
  while (!success && retryCount <= maxRetries) {
    try {
      if (retryCount > 0) {
        console.log(`Retry attempt ${retryCount}/${maxRetries} for ${url}`);
      }
      
      response = await fetch(url, options);
      success = true;
    } catch (error) {
      lastError = error as Error;
      retryCount++;
      if (retryCount > maxRetries) {
        throw new Error(`API call failed after ${maxRetries} retries: ${lastError.message}`);
      }
      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
  
  if (!response) {
    throw new Error("Failed to get response from server");
  }
  
  return response;
};

/**
 * Extracts text from an image using OCR
 * @param fileToUpload The file to analyze
 * @returns A promise resolving to the extracted text and tables
 */
// export const extractTextFromImage = async (
//   fileToUpload: ImageFile
// ): Promise<ApiResponse<{ text: string, tables: any[] }>> => {
//   try {
//     // Create form data for the API request
//     const formData = new FormData();
//     formData.append('uploads[]', fileToUpload as any);
    
//     // Build API URL for text extraction
//     const apiUrl = `${ApiConfig.datasetManagementUrl}${ApiConfig.endpoints.onlyPdfUpload}`;
//     console.log(`Calling text extraction API at: ${apiUrl}`);
    
//     const response = await fetchWithRetry(apiUrl, {
//       method: 'POST',
//       body: formData,
//       headers: {
//         'Accept': 'application/json',
//       }
//     });
    
//     console.log('Text extraction response status:', response.status);
    
//     if (!response.ok) {
//       return {
//         success: false,
//         data: null,
//         error: `Server responded with status: ${response.status}`
//       };
//     }
    
//     const data = await response.json();
    
//     if (data && data.success === 1) {
//       return {
//         success: true,
//         data: {
//           text: data.Data.text || '',
//           tables: data.Data.tables || []
//         },
//         error: null
//       };
//     } else {
//       return {
//         success: false,
//         data: null,
//         error: data.msg || 'Failed to analyze the image.'
//       };
//     }
//   } catch (error) {
//     const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
//     console.error('Error analyzing image:', errorMessage);
//     return {
//       success: false,
//       data: null,
//       error: errorMessage
//     };
//   }
// };

/**
 * Fetches batch data from the server
 * @param params Parameters for the batch data request
 * @returns A promise resolving to the batch data
 */
// export const fetchBatchData = async (
//   params: {
//     tenantId: string;
//     extractedData: ExtractedData;
//     fileToUpload: ImageFile;
//   }
// ): Promise<ApiResponse<any>> => {
//   try {
//     const { tenantId, extractedData, fileToUpload } = params;
//     const { batchNumber, productName, stage, pageNumber, version } = extractedData;
    
//     // Create form data
//     const formData = new FormData();
//     formData.append('tenant_id', tenantId);
//     formData.append('product_name', productName);
//     formData.append('stage', stage);
//     formData.append('version', version);
//     formData.append('batchNumber', batchNumber);
//     formData.append('pageNumber', pageNumber);
//     formData.append('uploads[]', fileToUpload as any);

//     console.log('Sending batch data request with parameters:', {
//       tenant_id: tenantId,
//       product_name: productName,
//       stage,
//       version,
//       batchNumber,
//       pageNumber,
//       file: fileToUpload.name
//     });

//     // Build API URL using ApiConfig
//     const apiUrl = `${ApiConfig.informationRetrievalUrl}${ApiConfig.endpoints.getBatchData}`;
//     console.log(`Calling API at: ${apiUrl}`);
    
//     const response = await fetchWithRetry(apiUrl, {
//       method: 'POST',
//       body: formData,
//       headers: {
//         'Accept': 'application/json',
//       }
//     });
    
//     console.log('getBatchData Response status:', response.status);
    
//     if (!response.ok) {
//       return {
//         success: false,
//         data: null,
//         error: `Server responded with status: ${response.status}`
//       };
//     }
    
//     const data = await response.json();
//     console.log('getBatchData Response data:', JSON.stringify(data).substring(0, 200) + '...');
    
//     if (data && data.success === 1) {
//       return {
//         success: true,
//         data: data.data,
//         error: null
//       };
//     } else {
//       return {
//         success: false,
//         data: null,
//         error: data.msg || 'Unable to get batch data from server'
//       };
//     }
//   } catch (error) {
//     const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
//     console.error('Error getting batch data:', errorMessage);
//     return {
//       success: false,
//       data: null,
//       error: errorMessage
//     };
//   }
// };

/**
 * Handle API errors in a standardized way
 * @param error The error message
 * @param title The title for the alert
 * @param defaultMessage Default message to show if error is null
 */
export const handleApiError = (error: string | null, title: string, defaultMessage: string): void => {
  const errorMessage = error || defaultMessage;
  console.error(`${title}:`, errorMessage);
  Alert.alert(title, errorMessage);
}; 

/**
 * Calls the Gemini API for image analysis (Live OOS/OOT)
 * @param imageFile The image file to upload
 * @param tenantId The tenant ID
 * @returns ApiResponse with batchNumber, pageNumber, version, dataSource, etc.
 */
export const analyzeImageWithGeminiAPI = async (
  imageFile: ImageFile,
  tenantId: string
): Promise<ApiResponse<any>> => {
  try {
    const formData = new FormData();
    formData.append('tenant_id', tenantId);
    // For React Native, use { uri, name, type }
    formData.append('uploads[]', {
      uri: imageFile.uri,
      name: imageFile.name,
      type: imageFile.type || 'image/jpeg',
    } as any);

    const apiUrl = `${ApiConfig.externalApiUrl}/live-oos-oot-by-gemini`;
    console.log(`Calling Gemini API at: ${apiUrl}`);

    const response = await fetchWithRetry(apiUrl, {
      method: 'POST',
      body: formData,
      headers: {
        'Accept': 'application/json',
      }
    });

    if (!response.ok) {
      return {
        success: false,
        data: null,
        error: `Server responded with status: ${response.status}`
      };
    }

    const data = await response.json();

    if (data && data.success === 1 && Array.isArray(data.result) && data.result.length > 0) {
      const result = data.result[0];
      return {
        success: true,
        data: {
          batchNumber: result.batchNumber || 'Not Found',
          pageNumber: result.pageNumber || 'Not Found',
          version: result.version || 'Not Found',
          dataSource: result.dataSource || [],
          // fullVersion: result.fullVersion || 'Not Found', // Uncomment if needed
        },
        error: null
      };
    } else {
      return {
        success: false,
        data: null,
        error: 'Unable to analyze image!'
      };
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    console.error('Error: Unable to analyze image. Error details:', errorMessage);
    return {
      success: false,
      data: null,
      error: errorMessage
    };
  }
};