import { File, Paths } from 'expo-file-system';
import { Alert } from 'react-native';

export interface ImageFile {
  uri: string;
  name: string;
  type: string;
}

export interface ExtractedData {
  batchNumber: string;
  pageNumber: string;
  version: string;
  dataSource: string;
  productName: string;
  stage: string;
  fullVersion: string;
}

/**
 * Validates an image file by checking its extension
 * @param uri The URI of the file to validate
 * @returns A promise resolving to the validated file info or null if invalid
 */
export const validateImageFile = async (uri: string): Promise<ImageFile | null> => {
  try {
    const file = new File(uri);
    const fileInfo = file.info();
    
    if (!fileInfo.exists) {
      console.error('File does not exist:', uri);
      return null;
    }
    
    const fileName = uri.split('/').pop() || 'image.jpg';
    const fileExtension = fileName.split('.').pop()?.toLowerCase() || 'jpg';
    
    // Check if extension is allowed
    const allowedExtensions = ['jpg', 'jpeg', 'png', 'tiff'];
    if (!allowedExtensions.includes(fileExtension)) {
      console.error('Invalid file extension:', fileExtension);
      return null;
    }
    
    // Create a file object for uploading
    return {
      uri,
      name: fileName,
      type: `image/${fileExtension === 'jpg' ? 'jpeg' : fileExtension}`
    };
  } catch (error) {
    console.error('Error validating image file:', error);
    return null;
  }
};

/**
 * Extracts data from OCR text
 * @param text The OCR text to process
 * @returns Extracted metadata
 */
export const extractDataFromOCR = (text: string): ExtractedData => {
  try {
    const batchRegex = /Batch #:\s*([\w\d]+)\s*([\w\d]+)/;
    const pageRegex = /Page\s+(\d+)\s+of/;
    const versionRegex = /Version\s+(\d+)/;
    const fullVersionRegex = /([\w\d-]+)\s+Version\s+\d+/;

    const batchMatch = text.match(batchRegex);
    const pageMatch = text.match(pageRegex);
    const versionMatch = text.match(versionRegex);
    const fullVersionMatch = text.match(fullVersionRegex);

    const batchNumber = batchMatch ? `${batchMatch[1]}${batchMatch[2]}` : "Not Found";
    
    const productName = batchNumber !== "Not Found" ? batchNumber.slice(1, 4) : ""; // BVA (letters 2, 3, 4)
    const stage = batchNumber !== "Not Found" ? batchNumber.charAt(4) : ""; // A (the 5th letter)
    const pageNumber = pageMatch ? pageMatch[1] : "Not Found";
    const version = versionMatch ? versionMatch[1] : "Not Found";
    const fullVersion = fullVersionMatch ? fullVersionMatch[1] : "Not Found";

    return {
    batchNumber,
    productName,
    stage,
    pageNumber,
    version,
    fullVersion,
    dataSource: '',
};
  } catch (error) {
    console.error("Error extracting data from OCR:", error);
    return {
      batchNumber: "Not Found",
      productName: "",
      stage: "",
      pageNumber: "Not Found",
      version: "Not Found",
      fullVersion: "Not Found",
      dataSource: '',
    };
  }
};

/**
 * Clean up temporary files
 * @param uri The URI of the file to clean up
 */
export const cleanupTempFile = async (uri: string): Promise<void> => {
  try {
    const cacheDir = Paths.cache?.uri || '';
    const docDir = Paths.document?.uri || '';
    
    if (uri.startsWith(cacheDir) || uri.startsWith(docDir)) {
      const file = new File(uri);
      const fileInfo = file.info();
      
      if (fileInfo.exists) {
        file.delete();
        console.log('Cleaned up temp file:', uri);
      }
    }
  } catch (error) {
    console.error('Error cleaning up temp file:', error);
  }
};

/**
 * Handle errors in a standardized way
 * @param error The error object
 * @param title The title for the alert
 * @param defaultMessage Default message to show if error doesn't have a message
 */
export const handleImageProcessingError = (error: any, title: string, defaultMessage: string): void => {
  const errorMessage = error?.message || defaultMessage;
  console.error(`${title}:`, error);
  Alert.alert(title, errorMessage);
};