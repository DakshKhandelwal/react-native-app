import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import * as XLSX from "xlsx";
import * as Sharing from "expo-sharing";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Theme context (if used)
import { useTheme } from "../context/theme/themeContext";

// Utility functions
import {
  validateImageFile,
  extractDataFromOCR,
  cleanupTempFile,
  handleImageProcessingError,
  ExtractedData,
  ImageFile,
} from "../utils/imageProcessing";

import {
  // extractTextFromImage,
  // fetchBatchData,
  analyzeImageWithGeminiAPI,
  handleApiError,
} from "../utils/apiUtils";
import ApiConfig from "../constants/api";

// TypeScript interfaces
interface BatchParameter {
  [key: string]: any;
  TEST_ID?: string;
}
interface BatchData {
  [key: string]: BatchParameter[];
}

export default function OOSOOTScreen() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const router = useRouter();

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [fileToUpload, setFileToUpload] = useState<ImageFile | null>(null);
  const [fileName, setFileName] = useState("");
  // const [fileExtension, setFileExtension] = useState("");
  const [showResults, setShowResults] = useState(false);

  // const [extractedTables, setExtractedTables] = useState<any[]>([]);
  // const [completeData, setCompleteData] = useState("");
  const [previousBatchData, setPreviousBatchData] = useState<BatchData>({});

  // Add batchNames and parameterNames state variables
  const [batchNames, setBatchNames] = useState<string[]>([]);
  const [parameterNames, setParameterNames] = useState<string[]>([]);
  const [isRetrying, setIsRetrying] = useState(false);
  const [isBatchDataLoading, setIsBatchDataLoading] = useState(false);

  const [extractedData, setExtractedData] = useState<ExtractedData>({
    batchNumber: "",
    pageNumber: "",
    version: "",
    dataSource: "",
    productName: "",
    stage: "",
    fullVersion: "",
  });

  const { batchNumber, productName, stage, pageNumber, version, dataSource } =
    extractedData;

  const [editableBatchNumber, setEditableBatchNumber] = useState(batchNumber);
  const [editablePageNumber, setEditablePageNumber] = useState(pageNumber);
  const [editableVersion, setEditableVersion] = useState(version);
  const [editableDataSource, setEditableDataSource] = useState(dataSource);
  // const [editableProductName, setEditableProductName] = useState(productName);
  // const [editableStage, setEditableStage] = useState(stage);

  const [tenantId, setTenantId] = useState("2");
  const [userId, setUserId] = useState("1");
  const [cameraPermissionStatus, setCameraPermissionStatus] = useState<
    string | null
  >(null);
  const [mediaLibraryPermissionStatus, setMediaLibraryPermissionStatus] =
    useState<string | null>(null);

  const [allProjects, setAllProjects] = useState<
    { name: string; id: string }[]
  >([]);
  // const [allProjectNames, setAllProjectNames] = useState<string[]>([]);
  const [selectedProject, setSelectedProject] = useState<{
    name: string;
    id: string;
  }>({
    name: "",
    id: "",
  });

  // Clear batch data when project changes
  useEffect(() => {
    setPreviousBatchData({});
    setParameterNames([]);
    setBatchNames([]);
    // setExtractedTables([]);
    // setCompleteData("");
    setShowResults(false);
  }, [selectedProject.id]);

  const [selectedProjectName, setSelectedProjectName] = useState("");
  const [projectLoader, setProjectLoader] = useState(false);
  const [showProjectPicker, setShowProjectPicker] = useState(false);

  const [searchQuery, setSearchQuery] = useState(
    "Compare the current batch data with previous batches and identify which parameters are OOS or OOT."
  );
  const [genAIResult, setGenAIResult] = useState<string | null>(null);
  const [genAILoader, setGenAILoader] = useState(false);

  const resetState = useCallback(() => {
    // setExtractedTables([]);
    // setCompleteData("");
    setPreviousBatchData({});
    setShowResults(false);
    setExtractedData({
      batchNumber: "",
      pageNumber: "",
      version: "",
      dataSource: "",
      productName: "",
      stage: "",
      fullVersion: "",
    });
  }, []);

  const updateExtractedData = useCallback((data: ExtractedData) => {
    setExtractedData(data);
  }, []);

  useEffect(() => {
    const loadStorageData = async () => {
      try {
        const storedTenantId = await AsyncStorage.getItem("global_tenant_id");
        const storedUserId = await AsyncStorage.getItem("userId");
        if (storedTenantId) setTenantId(storedTenantId);
        if (storedUserId) setUserId(storedUserId);
        await checkPermissions();
        await getProjects();
      } catch (error) {
        handleImageProcessingError(
          error,
          "Storage Error",
          "Error loading data from storage"
        );
      }
    };
    loadStorageData();
    return () => {
      if (selectedImage) {
        cleanupTempFile(selectedImage);
      }
    };
  }, []);

  useEffect(() => {
    setEditableBatchNumber(batchNumber);
    setEditablePageNumber(pageNumber);
    // setEditableVersion(version);
    setEditableDataSource(dataSource);
    // setEditableProductName(productName);
    // setEditableStage(stage);
  }, [batchNumber, pageNumber, dataSource]);

  const checkPermissions = async () => {
    try {
      const cameraStatus = (await ImagePicker.getCameraPermissionsAsync())
        .status;
      const mediaStatus = (await ImagePicker.getMediaLibraryPermissionsAsync())
        .status;
      setCameraPermissionStatus(cameraStatus);
      setMediaLibraryPermissionStatus(mediaStatus);
      return { cameraStatus, mediaStatus };
    } catch (error) {
      handleImageProcessingError(
        error,
        "Permission Error",
        "Error checking permissions"
      );
      return { cameraStatus: "unknown", mediaStatus: "unknown" };
    }
  };

  const requestCameraPermission = async (): Promise<boolean> => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      setCameraPermissionStatus(status);
      return status === "granted";
    } catch (error) {
      handleImageProcessingError(
        error,
        "Permission Error",
        "Error requesting camera permission"
      );
      return false;
    }
  };

  const requestMediaLibraryPermission = async (): Promise<boolean> => {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      setMediaLibraryPermissionStatus(status);
      return status === "granted";
    } catch (error) {
      handleImageProcessingError(
        error,
        "Permission Error",
        "Error requesting media library permission"
      );
      return false;
    }
  };

  const openAppSettings = async () => {
    try {
      if (Platform.OS === "ios") {
        await Linking.openURL("app-settings:");
      } else {
        await Linking.openSettings();
      }
    } catch (error) {
      handleImageProcessingError(
        error,
        "Settings Error",
        "Unable to open settings. Please open your device settings manually."
      );
    }
  };

  const takePhoto = async () => {
    try {
      if (cameraPermissionStatus !== "granted") {
        const granted = await requestCameraPermission();
        if (!granted) {
          Alert.alert(
            "Camera Permission Required",
            "This app needs camera access to take photos. Please enable it in your device settings.",
            [
              { text: "Cancel", style: "cancel" },
              { text: "Open Settings", onPress: openAppSettings },
            ]
          );
          return;
        }
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: "images",
        allowsEditing: false,
        // aspect: [4, 3],
        quality: 0.8,
      });
      if (!result.canceled) {
        processImageResult(result);
      }
    } catch (error) {
      handleImageProcessingError(
        error,
        "Camera Error",
        "Failed to access camera"
      );
    }
  };

  const processImageResult = useCallback(
    (result: ImagePicker.ImagePickerResult) => {
      try {
        if (!result.canceled && result.assets && result.assets.length > 0) {
          const uri = result.assets[0].uri;
          setSelectedImage(uri);
          processSelectedImage(uri);
        }
      } catch (error) {
        handleImageProcessingError(
          error,
          "Image Processing Error",
          "Failed to process selected image"
        );
      }
    },
    []
  );

  const processSelectedImage = useCallback(
    async (uri: string) => {
      try {
        const imageFile = await validateImageFile(uri);
        console.log("Validated image file:", imageFile);
        if (!imageFile) {
          Alert.alert(
            "Invalid File",
            "Please upload only image files (JPG, JPEG, PNG, TIFF)"
          );
          setSelectedImage(null);
          return;
        }
        setSelectedImage(uri);
        setFileToUpload(imageFile);
        setFileName(imageFile.name);
        // setFileExtension(imageFile.name.split(".").pop()?.toLowerCase() || "");
        resetState();
      } catch (error) {
        handleImageProcessingError(
          error,
          "File Processing Error",
          "Failed to process selected image"
        );
        setSelectedImage(null);
      }
    },
    [resetState]
  );

  const pickImage = async () => {
    try {
      if (mediaLibraryPermissionStatus !== "granted") {
        const granted = await requestMediaLibraryPermission();
        if (!granted) {
          Alert.alert(
            "Gallery Permission Required",
            "This app needs photo library access to select images. Please enable it in your device settings.",
            [
              { text: "Cancel", style: "cancel" },
              { text: "Open Settings", onPress: openAppSettings },
            ]
          );
          return;
        }
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: "images",
        allowsEditing: false,
        // aspect: [4, 3],
        quality: 0.8,
      });
      if (!result.canceled) {
        processImageResult(result);
      }
    } catch (error) {
      handleImageProcessingError(
        error,
        "Gallery Error",
        "Failed to access photo library"
      );
    }
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["image/*"],
        copyToCacheDirectory: true,
      });
      if (
        result.canceled === false &&
        result.assets &&
        result.assets.length > 0
      ) {
        const asset = result.assets[0];
        const uri = asset.uri;
        if (!uri) {
          Alert.alert("File Error", "Could not access the selected file.");
          return;
        }
        await processSelectedImage(uri);
      }
    } catch (error) {
      handleImageProcessingError(
        error,
        "Document Picker Error",
        "Failed to select document"
      );
    }
  };

  const getProjects = useCallback(async () => {
    setProjectLoader(true);
    setAllProjects([]);
    // setAllProjectNames([]);
    setSelectedProject({
      name: "",
      id: "",
    });
    setSelectedProjectName("");

    const body = {
      uid: userId,
      tenant_id: tenantId,
    };

    try {
      const apiUrl = `${ApiConfig.informationRetrievalUrl}/listProjectsDataset`;
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      setProjectLoader(false);
      if (data.success === 1 && data.result) {
        const projects = data.result.map((proj: any) => ({
          name: proj.name,
          id: proj.id,
        }));
        // const projectNames = data.result.map((proj: any) => proj.name);
        setAllProjects(projects);
        // setAllProjectNames(projectNames);
      } else {
        console.log("Unable to fetch projects", data);
        Alert.alert("Unable to fetch projects");
      }
    } catch (error) {
      setProjectLoader(false);
      console.log("Unable to fetch projects");
      Alert.alert("Unable to fetch projects");
    }
  }, [userId, tenantId]);

  const runAnalysisWithProject = useCallback(
    async (project: { id: string; name: string }) => {
      try {
        setIsAnalyzing(true);
        if (!fileToUpload) {
          Alert.alert("Error", "No file selected for analysis.");
          return;
        }
        // Call Gemini API as before
        const result = await analyzeImageWithGeminiAPI(fileToUpload, tenantId);
        if (!result.success) {
          handleApiError(
            result.error,
            "Analysis Failed",
            "Failed to analyze the image."
          );
          return;
        }
        const extractedData = {
          batchNumber: result.data.batchNumber,
          pageNumber: result.data.pageNumber,
          version: result.data.version,
          dataSource: result.data.dataSource,
          productName: "",
          stage: "",
          fullVersion: "",
        };
        updateExtractedData(extractedData);
        setEditableBatchNumber(result.data.batchNumber);
        setEditablePageNumber(result.data.pageNumber);
        setEditableDataSource(result.data.dataSource);
        setEditableVersion(result.data.version);
        setShowResults(true);

        // Pass project info to getBatchData
        getBatchDataWithProject(
          project.id,
          project.name,
          result.data.batchNumber,
          result.data.pageNumber,
          result.data.dataSource,
          result.data.version
        );
      } finally {
        setIsAnalyzing(false);
      }
    },
    [fileToUpload, tenantId, updateExtractedData]
  );

  const analyzeImage = useCallback(async () => {
    try {
      if (!fileToUpload) {
        Alert.alert("Error", "Please select a file first.");
        return;
      }

      if (!selectedProject.id || !selectedProjectName) {
        Alert.alert("Error", "Please select a project first.");
        return;
      }

      setIsAnalyzing(true);
      // Directly run analysis with the already selected project
      await runAnalysisWithProject(selectedProject);
    } catch (error) {
      handleImageProcessingError(
        error,
        "Analysis Error",
        "An error occurred while preparing analysis."
      );
    } finally {
      setIsAnalyzing(false);
    }
  }, [
    fileToUpload,
    selectedProject,
    selectedProjectName,
    runAnalysisWithProject,
  ]);

  const getBatchDataWithProject = useCallback(
    async (
      projectId: string,
      projectName: string,
      batchNumber: string,
      pageNumber: string,
      dataSource: string,
      version: string
    ) => {
      setIsBatchDataLoading(true);
      try {
        // Show loader if needed
        // setGifLoader2(true); // If you want a loader
        const formData = new FormData();
        formData.append("tenant_id", tenantId);
        // formData.append('product_name', extractedData.productName);
        // formData.append('stage', extractedData.stage);
        // If you have project info, add it here
        formData.append("project_id", projectId);
        formData.append("project_name", projectName);
        formData.append("batchNumber", batchNumber);
        formData.append("version", version);
        formData.append("pageNumber", pageNumber);
        formData.append("dataSource", dataSource);
        formData.append("uploads[]", fileToUpload as any);

        const apiUrl = `${ApiConfig.informationRetrievalUrl}/getBatchData`;
        console.log("Calling getBatchData API with:", {
          batchNumber: batchNumber,
          pageNumber: pageNumber,
          dataSource: dataSource,
          // version: version,
          fileToUpload,
        });
        const response = await fetch(apiUrl, {
          method: "POST",
          body: formData,
          headers: { Accept: "application/json" },
        });
        // setGifLoader2(false);
        const data = await response.json();
        console.log("getBatchData API response:", data);
        if (data && data.success === 1) {
          // Directly access batchNames and parameterNames from API response
          const batchNames = (data.batchNames || [])
            .slice()
            .sort((a: string, b: string) => b.localeCompare(a));
          const parameterNames = data.parameterNames || [];
          // Store in state for table rendering
          setBatchNames(batchNames);
          setParameterNames(parameterNames);

          const previousBatchDataUnordered = data.data;
          // Sort and process batch data as needed
          const allBatchData = Object.keys(previousBatchDataUnordered).reduce(
            (acc: Record<string, any[]>, key) => {
              if (Array.isArray(previousBatchDataUnordered[key])) {
                acc[key] = previousBatchDataUnordered[key];
              } else {
                acc[key] = [];
              }
              return acc;
            },
            {}
          );
          const sortedKeys = Object.keys(allBatchData).sort((a, b) =>
            b.localeCompare(a)
          );
          const sortedBatchData: Record<string, any[]> = {};
          sortedKeys.forEach((key) => {
            sortedBatchData[key] = allBatchData[key];
          });
          setPreviousBatchData(sortedBatchData);
          //   Alert.alert("Image processing completed successfully!");
          // If you want to generate plots, call your function here
          // generatePlots();
        } else {
          setPreviousBatchData({});
          Alert.alert(
            data && data.msg ? data.msg : "Unable to get previous batch data"
          );
        }
      } catch (error) {
        // setGifLoader2(false);
        setPreviousBatchData({});
        Alert.alert("Unable to get previous batch data");
      } finally {
        setIsBatchDataLoading(false);
      }
    },
    [
      tenantId,
      editableBatchNumber,
      editablePageNumber,
      editableDataSource,
      fileToUpload,
    ]
  );

  const retryExtraction = useCallback(
    async (projectId: string, projectName: string) => {
      if (
        !editableBatchNumber ||
        !editablePageNumber ||
        !editableVersion ||
        !editableDataSource
      ) {
        Alert.alert("Please fill all fields before retrying.");
        return;
      }

      setIsRetrying(true);
      setPreviousBatchData({});
      setBatchNames([]);
      setParameterNames([]);

      try {
        // Call getBatchData with updated values
        await getBatchDataWithProject(
          projectId,
          projectName,
          editableBatchNumber,
          editablePageNumber,
          editableDataSource,
          editableVersion
        );
      } catch (error) {
        console.error("Error during retry:", error);
        Alert.alert("Error", "Failed to retry extraction");
      } finally {
        setIsRetrying(false);
      }
    },
    [
      editableBatchNumber,
      editablePageNumber,
      editableVersion,
      editableDataSource,
      getBatchDataWithProject,
    ]
  );

  // Helper function to get parameter value
  const getParameterValue = (batchKey: string, param: string): string => {
    const batchArr = previousBatchData[batchKey];
    if (!batchArr || !Array.isArray(batchArr)) {
      return "";
    }

    // Each object in the array has a 'name' and 'value' property
    // Find the object where name matches the parameter
    const found = batchArr.find((rec) => rec.name === param);

    if (found && found.value !== undefined) {
      return String(found.value);
    }

    return "";
  };

  const downloadExcel = async () => {
    try {
      if (
        !previousBatchData ||
        batchNames.length === 0 ||
        parameterNames.length === 0
      ) {
        Alert.alert("Export Failed", "No batch data available for download.");
        return;
      }

      // Build header row: ["Parameter Name", ...batchNames]
      const headerRow = ["Parameter Name", ...batchNames];

      // Build table rows: each parameter as a row, each batch as a column
      const tableRows = parameterNames.map((param) => {
        const row = [param];
        batchNames.forEach((batchKey) => {
          // Find value for this batch/param
          const batchArr = previousBatchData[batchKey];
          let value = "";
          if (Array.isArray(batchArr)) {
            const found = batchArr.find((rec) => rec.name === param);
            if (found && found.value !== undefined) value = String(found.value);
          }
          row.push(value);
        });
        return row;
      });

      // Combine header and rows
      const excelData = [headerRow, ...tableRows];

      // Create worksheet and workbook
      const ws = XLSX.utils.aoa_to_sheet(excelData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Batch Data");

      // Write and share
      const fileName = `BatchData_${
        new Date().toISOString().split("T")[0]
      }.xlsx`;
      const fileUri = `${Paths.document.uri}${fileName}`;
      const wbout = XLSX.write(wb, { type: "base64", bookType: "xlsx" });

      const file = new File(fileUri);
      file.write(wbout, { encoding: "base64" });

      await Sharing.shareAsync(fileUri, {
        mimeType:
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        dialogTitle: "Download Excel File",
        UTI: "com.microsoft.excel.xlsx",
      });
    } catch (error) {
      Alert.alert(
        "Export Failed",
        "Failed to create Excel file. Please try again."
      );
    }
  };

  const tableToHTML = () => {
    if (!batchNames.length || !parameterNames.length) return "";
    let html = "<table border='1' style='border-collapse:collapse;'>";
    html += "<tr><th>Parameter Name</th>";
    batchNames.forEach((batch) => {
      html += `<th>${batch}</th>`;
    });
    html += "</tr>";
    parameterNames.forEach((param) => {
      html += `<tr><td>${param}</td>`;
      batchNames.forEach((batch) => {
        html += `<td>${getParameterValue(batch, param)}</td>`;
      });
      html += "</tr>";
    });
    html += "</table>";
    return html;
  };

  const analyzeTableByGenAI = async () => {
    if (!searchQuery.trim()) {
      Alert.alert("Error", "Please enter a search query first!");
      return;
    }
    setGenAILoader(true);
    setGenAIResult(null);

    const htmlTable = tableToHTML();
    const body = {
      tenant_id: tenantId,
      table_html: htmlTable,
      search_query: searchQuery,
    };

    try {
      const apiUrl = `${ApiConfig.externalApiUrl}/analyzeBatchDataTable`;
      console.log("GenAI Table Analysis Request:", { apiUrl, body });

      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          Accept: "text/html", // Changed to expect HTML
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      // Get the response as text (HTML)
      const htmlResult = await response.text();

      console.log(
        "GenAI Table Analysis Response:",
        htmlResult.substring(0, 200)
      ); // Log first 200 chars
      setGenAILoader(false);

      if (response.ok && htmlResult) {
        setGenAIResult(htmlResult);
        Alert.alert("Success", "Analysis completed successfully!");
      } else {
        setGenAIResult(null);
        Alert.alert("Error", "Unable to analyze table data!");
      }
    } catch (error) {
      setGenAILoader(false);
      setGenAIResult(null);
      console.error("GenAI Table Analysis Error:", error);
      Alert.alert("Error", "Unable to analyze table data!");
    }
  };

  const handleGoBack = useCallback(() => {
    Alert.alert("Leave Module", "Are you sure you want to exit Live OOS/OOT?", [
      { text: "Cancel", style: "cancel" },
      { text: "Exit", onPress: () => router.back() },
    ]);
  }, [router]);

  return (
    <SafeAreaView
      className={`flex-1 ${isDark ? "bg-secondary-900" : "bg-gray-50"}`}
    >
      <StatusBar style={isDark ? "light" : "dark"} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 24}
      >
        <View
          className="flex-row items-center px-4 py-3"
          style={[
            { backgroundColor: isDark ? "#1F2229" : "#ffffff" },
            styles.headerShadow,
          ]}
        >
          <TouchableOpacity
            className="p-2"
            onPress={handleGoBack}
            accessible
            accessibilityLabel="Go back"
            accessibilityHint="Returns to the previous screen"
            accessibilityRole="button"
          >
            <Ionicons
              name="arrow-back"
              size={24}
              color={isDark ? "#FFFFFF" : "#1F2229"}
            />
          </TouchableOpacity>
          <Text
            className={`text-xl font-bold ml-3 ${
              isDark ? "text-white" : "text-secondary-900"
            }`}
          >
            Live OOS/OOT
          </Text>
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 16,
            paddingBottom: 0,
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* Project Selection Section - Full Width */}
          <View
            className={`mb-4 p-4 rounded-lg ${
              isDark ? "bg-secondary-800" : "bg-white"
            }`}
            style={styles.cardShadow}
          >
            <Text
              className={`text-base font-semibold mb-3 ${
                isDark ? "text-white" : "text-secondary-900"
              }`}
            >
              Select Project
            </Text>

            <TouchableOpacity
              className={`flex-row items-center justify-between p-3 rounded-lg border ${
                isDark
                  ? "bg-secondary-700 border-secondary-600"
                  : "bg-gray-50 border-gray-300"
              }`}
              onPress={() => {
                if (allProjects.length === 0) {
                  getProjects();
                }
                setShowProjectPicker(true);
              }}
              disabled={projectLoader}
            >
              {projectLoader ? (
                <ActivityIndicator
                  size="small"
                  color={isDark ? "#fff" : "#222"}
                />
              ) : (
                <>
                  <Text
                    className={`flex-1 ${
                      selectedProjectName
                        ? isDark
                          ? "text-white"
                          : "text-secondary-900"
                        : isDark
                        ? "text-secondary-400"
                        : "text-secondary-500"
                    }`}
                    numberOfLines={1}
                  >
                    {selectedProjectName || "Tap to select a project"}
                  </Text>
                  <Ionicons
                    name="chevron-down"
                    size={20}
                    color={isDark ? "#9CA3AF" : "#6B7280"}
                  />
                </>
              )}
            </TouchableOpacity>

            {selectedProjectName && (
              <View className="flex-row items-center mt-2">
                <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                <Text
                  className={`ml-1 text-sm ${
                    isDark ? "text-secondary-300" : "text-secondary-600"
                  }`}
                >
                  Project selected
                </Text>
              </View>
            )}
          </View>

          {/* Project Selection Modal */}
          {showProjectPicker && (
            <View
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 0,
                bottom: 0,
                backgroundColor: "rgba(0,0,0,0.5)",
                justifyContent: "center",
                alignItems: "center",
                zIndex: 1000,
              }}
            >
              <View
                style={{
                  backgroundColor: isDark ? "#1F2937" : "#FFFFFF",
                  borderRadius: 12,
                  padding: 20,
                  width: "85%",
                  maxHeight: "70%",
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 10,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 16,
                    paddingBottom: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: isDark ? "#374151" : "#E5E7EB",
                  }}
                >
                  <Text
                    style={{
                      fontWeight: "bold",
                      fontSize: 18,
                      color: isDark ? "#F9FAFB" : "#111827",
                    }}
                  >
                    Select Project
                  </Text>
                  <TouchableOpacity
                    onPress={() => setShowProjectPicker(false)}
                    style={{ padding: 4 }}
                  >
                    <Ionicons
                      name="close"
                      size={24}
                      color={isDark ? "#9CA3AF" : "#6B7280"}
                    />
                  </TouchableOpacity>
                </View>

                {projectLoader ? (
                  <View style={{ padding: 40, alignItems: "center" }}>
                    <ActivityIndicator size="large" color="#3B82F6" />
                    <Text
                      style={{
                        marginTop: 12,
                        color: isDark ? "#9CA3AF" : "#6B7280",
                      }}
                    >
                      Loading projects...
                    </Text>
                  </View>
                ) : allProjects.length === 0 ? (
                  <View style={{ padding: 40, alignItems: "center" }}>
                    <Ionicons
                      name="folder-open-outline"
                      size={48}
                      color={isDark ? "#4B5563" : "#D1D5DB"}
                    />
                    <Text
                      style={{
                        marginTop: 12,
                        color: isDark ? "#9CA3AF" : "#6B7280",
                        textAlign: "center",
                      }}
                    >
                      No projects found
                    </Text>
                    <TouchableOpacity
                      style={{
                        marginTop: 16,
                        paddingVertical: 8,
                        paddingHorizontal: 16,
                        backgroundColor: "#3B82F6",
                        borderRadius: 6,
                      }}
                      onPress={() => {
                        getProjects();
                      }}
                    >
                      <Text style={{ color: "#fff", fontWeight: "600" }}>
                        Refresh
                      </Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <ScrollView
                    style={{ maxHeight: 400 }}
                    showsVerticalScrollIndicator={true}
                  >
                    {allProjects.map((proj, index) => (
                      <TouchableOpacity
                        key={proj.id}
                        style={{
                          paddingVertical: 14,
                          paddingHorizontal: 16,
                          borderBottomWidth:
                            index < allProjects.length - 1 ? 1 : 0,
                          borderBottomColor: isDark ? "#374151" : "#E5E7EB",
                          backgroundColor:
                            selectedProject.id === proj.id
                              ? isDark
                                ? "#374151"
                                : "#EFF6FF"
                              : "transparent",
                          borderRadius: 6,
                          marginBottom: 4,
                          flexDirection: "row",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                        onPress={() => {
                          setSelectedProject(proj);
                          setSelectedProjectName(proj.name);
                          setShowProjectPicker(false);
                        }}
                      >
                        <View style={{ flex: 1, marginRight: 8 }}>
                          <Text
                            style={{
                              color: isDark ? "#F9FAFB" : "#111827",
                              fontSize: 15,
                              fontWeight:
                                selectedProject.id === proj.id ? "600" : "400",
                            }}
                          >
                            {proj.name}
                          </Text>
                        </View>
                        {selectedProject.id === proj.id && (
                          <Ionicons
                            name="checkmark-circle"
                            size={20}
                            color="#10B981"
                          />
                        )}
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              </View>
            </View>
          )}

          {/* Rest of your content - Image, buttons, etc. */}
          <View
            // className={`items-center justify-center mb-6 rounded-lg overflow-hidden ${
            //   selectedImage ? "" : "border-2 border-dashed p-8"
            // } ${isDark ? "bg-secondary-800" : "bg-white"}`}
            // style={
            //   selectedImage
            //     ? { height: 300 }
            //     : {
            //         minHeight: 200,
            //         borderColor: isDark ? "#374151" : "#D1D5DB",
            //       }
            // }
            // style={[
            //   {
            //     alignItems: "center",
            //     justifyContent: "center",
            //     marginBottom: 24,
            //     borderRadius: 8,
            //     overflow: "hidden",
            //     backgroundColor: isDark ? "#1F2937" : "#FFFFFF",
            //   },
            //   selectedImage
            //     ? { height: 300 }
            //     : {
            //         borderWidth: 2,
            //         borderStyle: "dashed",
            //         borderColor: isDark ? "#374151" : "#D1D5DB",
            //         padding: 32,
            //         minHeight: 200,
            //       },
            // ]}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 24,
              borderRadius: 8,
              overflow: "hidden",
              backgroundColor: isDark ? "#1F2937" : "#FFFFFF",
              height: selectedImage ? 300 : "auto",
              minHeight: !selectedImage ? 200 : "auto",
              borderWidth: !selectedImage ? 2 : 0,
              borderStyle: !selectedImage ? "dashed" : "solid",
              borderColor: isDark ? "#374151" : "#D1D5DB",
              padding: !selectedImage ? 32 : 0,
            }}
          >
            {selectedImage ? (
              <Image
                source={{ uri: selectedImage }}
                style={{ width: "100%", height: "100%" }}
                resizeMode="contain"
                accessible
                accessibilityLabel="Selected image for analysis"
              />
            ) : (
              <View className="items-center">
                <Ionicons
                  name="image-outline"
                  size={64}
                  color={isDark ? "#9BAACE" : "#5D667C"}
                />
                <Text
                  className={`text-center mt-4 text-base ${
                    isDark ? "text-secondary-300" : "text-secondary-600"
                  }`}
                >
                  Select an image to analyze
                </Text>
              </View>
            )}
          </View>

          {fileName && (
            <View
              className={`mb-4 p-3 rounded-lg ${
                isDark ? "bg-secondary-800" : "bg-white"
              }`}
              style={styles.cardShadow}
            >
              <Text
                className={`text-base ${
                  isDark ? "text-white" : "text-secondary-900"
                }`}
              >
                Selected file: {fileName}
              </Text>
            </View>
          )}

          {/* Camera, Gallery, File buttons */}
          <View className="flex-row justify-between mb-6">
            <TouchableOpacity
              className={`items-center justify-center rounded-lg p-4 flex-1 mr-3 ${
                isDark ? "bg-secondary-800" : "bg-white"
              }`}
              style={styles.cardShadow}
              onPress={takePhoto}
            >
              <Ionicons name="camera-outline" size={32} color="#1B91ED" />
              <Text
                className={`mt-2 text-center ${
                  isDark ? "text-white" : "text-secondary-900"
                }`}
              >
                Camera
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className={`items-center justify-center rounded-lg p-4 flex-1 mx-1.5 ${
                isDark ? "bg-secondary-800" : "bg-white"
              }`}
              style={styles.cardShadow}
              onPress={pickImage}
            >
              <Ionicons name="images-outline" size={32} color="#4CAF50" />
              <Text
                className={`mt-2 text-center ${
                  isDark ? "text-white" : "text-secondary-900"
                }`}
              >
                Gallery
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className={`items-center justify-center rounded-lg p-4 flex-1 ml-3 ${
                isDark ? "bg-secondary-800" : "bg-white"
              }`}
              style={styles.cardShadow}
              onPress={pickDocument}
            >
              <Ionicons name="document-outline" size={32} color="#FF9800" />
              <Text
                className={`mt-2 text-center ${
                  isDark ? "text-white" : "text-secondary-900"
                }`}
              >
                File
              </Text>
            </TouchableOpacity>
          </View>

          {/* Analyze Button */}
          <View className="mb-6">
            <TouchableOpacity
              style={{
                paddingVertical: 16,
                borderRadius: 8,
                alignItems: "center",
                justifyContent: "center",
                width: "100%",
                backgroundColor:
                  !selectedImage || isAnalyzing
                    ? isDark
                      ? "#4B5563"
                      : "#D1D5DB"
                    : "#3B82F6", // Same blue as retry button
                opacity: !selectedImage || isAnalyzing ? 0.7 : 1,
              }}
              onPress={analyzeImage}
              disabled={!selectedImage || isAnalyzing}
              activeOpacity={0.7}
            >
              {isAnalyzing ? (
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <ActivityIndicator color="#FFFFFF" size="small" />
                  <Text
                    style={{
                      color: "#FFFFFF",
                      fontSize: 16,
                      fontWeight: "600",
                      marginLeft: 8,
                    }}
                  >
                    Analyzing...
                  </Text>
                </View>
              ) : (
                <Text
                  style={{ color: "#FFFFFF", fontSize: 16, fontWeight: "600" }}
                >
                  Analyze Image
                </Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Document Information with Retry Button */}
          {batchNumber && batchNumber !== "Not Found" && (
            <View
              className={`mt-6 p-4 rounded-lg ${
                isDark ? "bg-secondary-800" : "bg-white"
              }`}
              style={styles.cardShadow}
            >
              <Text
                className={`text-lg font-bold mb-4 ${
                  isDark ? "text-white" : "text-secondary-900"
                }`}
              >
                Document Information
              </Text>

              <View className="flex-row justify-between items-center mb-3">
                <Text
                  className={`text-base ${
                    isDark ? "text-secondary-300" : "text-secondary-600"
                  }`}
                >
                  Batch Number:
                </Text>
                <TextInput
                  style={{
                    color: isDark ? "#fff" : "#222",
                    fontWeight: "bold",
                    backgroundColor: isDark ? "#23272f" : "#f3f4f6",
                    borderRadius: 6,
                    paddingHorizontal: 8,
                    minWidth: 80,
                  }}
                  value={editableBatchNumber}
                  onChangeText={setEditableBatchNumber}
                  placeholder="Batch Number"
                  placeholderTextColor={isDark ? "#888" : "#aaa"}
                />
              </View>

              <View className="flex-row justify-between items-center mb-3">
                <Text
                  className={`text-base ${
                    isDark ? "text-secondary-300" : "text-secondary-600"
                  }`}
                >
                  Page Number:
                </Text>
                <TextInput
                  style={{
                    color: isDark ? "#fff" : "#222",
                    fontWeight: "bold",
                    backgroundColor: isDark ? "#23272f" : "#f3f4f6",
                    borderRadius: 6,
                    paddingHorizontal: 8,
                    minWidth: 80,
                  }}
                  value={editablePageNumber}
                  onChangeText={setEditablePageNumber}
                  placeholder="Page Number"
                  placeholderTextColor={isDark ? "#888" : "#aaa"}
                  keyboardType="numeric"
                />
              </View>

              <View className="flex-row justify-between items-center mb-3">
                <Text
                  className={`text-base ${
                    isDark ? "text-secondary-300" : "text-secondary-600"
                  }`}
                >
                  Data Source:
                </Text>
                <TextInput
                  style={{
                    color: isDark ? "#fff" : "#222",
                    fontWeight: "bold",
                    backgroundColor: isDark ? "#23272f" : "#f3f4f6",
                    borderRadius: 6,
                    paddingHorizontal: 8,
                    minWidth: 80,
                  }}
                  value={editableDataSource}
                  onChangeText={setEditableDataSource}
                  placeholder="Data Source"
                  placeholderTextColor={isDark ? "#888" : "#aaa"}
                />
              </View>

              {/* Retry Button with Loader and Click Effect */}
              <TouchableOpacity
                className="mt-4 py-3 px-4 rounded-md flex-row items-center justify-center"
                style={{
                  backgroundColor: isRetrying ? "#9CA3AF" : "#3B82F6",
                  opacity: isRetrying ? 0.7 : 1,
                }}
                onPress={() =>
                  retryExtraction(selectedProject.id, selectedProjectName)
                }
                disabled={isRetrying}
                activeOpacity={0.7}
              >
                {isRetrying ? (
                  <>
                    <ActivityIndicator color="#FFFFFF" size="small" />
                    <Text className="text-white font-semibold ml-2">
                      Retrying...
                    </Text>
                  </>
                ) : (
                  <>
                    <Ionicons
                      name="refresh-outline"
                      size={20}
                      color="#FFFFFF"
                      style={{ marginRight: 8 }}
                    />
                    <Text className="text-white font-semibold">
                      Retry Extraction
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* Table - Your existing table code */}
          {parameterNames &&
            parameterNames.length > 0 &&
            batchNames &&
            batchNames.length > 0 && (
              <>
                <View style={{ marginTop: 24, marginBottom: 0 }}>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={true}
                    style={{
                      borderRadius: 8,
                      borderWidth: 1,
                      borderColor: isDark ? "#374151" : "#E5E7EB",
                    }}
                  >
                    <View>
                      {/* First Header Row: Parameter Name + Batch Names */}
                      <View
                        style={{
                          flexDirection: "row",
                          backgroundColor: isDark ? "#374151" : "#F3F4F6",
                          borderTopLeftRadius: 8,
                          borderTopRightRadius: 8,
                        }}
                      >
                        <View
                          style={{
                            width: 200,
                            justifyContent: "center",
                            alignItems: "center",
                            borderRightWidth: 1,
                            borderColor: isDark ? "#4B5563" : "#D1D5DB",
                            paddingVertical: 16,
                            paddingHorizontal: 12,
                          }}
                        >
                          <Text
                            style={{
                              fontWeight: "bold",
                              color: isDark ? "#F9FAFB" : "#111827",
                              fontSize: 15,
                              textAlign: "center",
                            }}
                          >
                            Parameter Name
                          </Text>
                        </View>

                        {batchNames.map((batchKey) => (
                          <View
                            key={batchKey}
                            style={{
                              width: 180,
                              justifyContent: "center",
                              alignItems: "center",
                              borderRightWidth: 1,
                              borderBottomWidth: 1,
                              borderColor: isDark ? "#4B5563" : "#D1D5DB",
                              paddingVertical: 12,
                              paddingHorizontal: 8,
                            }}
                          >
                            <Text
                              style={{
                                fontWeight: "bold",
                                color: isDark ? "#F9FAFB" : "#111827",
                                fontSize: 15,
                                textAlign: "center",
                              }}
                            >
                              {batchKey}
                            </Text>
                          </View>
                        ))}
                      </View>

                      {/* Second Header Row: Value labels */}
                      <View
                        style={{
                          flexDirection: "row",
                          backgroundColor: isDark ? "#374151" : "#F3F4F6",
                          borderTopWidth: 1,
                          borderColor: isDark ? "#4B5563" : "#D1D5DB",
                        }}
                      >
                        <View
                          style={{
                            width: 200,
                            borderRightWidth: 1,
                            borderColor: isDark ? "#4B5563" : "#D1D5DB",
                          }}
                        />

                        {batchNames.map((batchKey) => (
                          <View
                            key={batchKey + "-value"}
                            style={{
                              width: 180,
                              justifyContent: "center",
                              alignItems: "center",
                              borderRightWidth: 1,
                              borderBottomWidth: 1,
                              borderColor: isDark ? "#4B5563" : "#D1D5DB",
                              paddingVertical: 10,
                              paddingHorizontal: 8,
                            }}
                          >
                            <Text
                              style={{
                                fontWeight: "600",
                                color: isDark ? "#F9FAFB" : "#111827",
                                fontSize: 14,
                              }}
                            >
                              Value
                            </Text>
                          </View>
                        ))}
                      </View>

                      {/* Table Body: Data rows */}
                      {parameterNames.map((param, idx) => (
                        <View
                          key={param}
                          style={{
                            flexDirection: "row",
                            borderBottomWidth: 1,
                            borderColor: isDark ? "#374151" : "#E5E7EB",
                            backgroundColor:
                              idx % 2 === 0
                                ? isDark
                                  ? "#1F2937"
                                  : "#FFFFFF"
                                : isDark
                                ? "#111827"
                                : "#F9FAFB",
                          }}
                        >
                          {/* Parameter name */}
                          <View
                            style={{
                              width: 200,
                              justifyContent: "center",
                              borderRightWidth: 1,
                              borderColor: isDark ? "#4B5563" : "#D1D5DB",
                              paddingVertical: 12,
                              paddingHorizontal: 12,
                            }}
                          >
                            <Text
                              style={{
                                color: isDark ? "#E5E7EB" : "#374151",
                                fontSize: 13,
                                lineHeight: 18,
                                flexWrap: "wrap",
                              }}
                            >
                              {param}
                            </Text>
                          </View>

                          {/* Values for each batch */}
                          {batchNames.map((batchKey) => (
                            <View
                              key={param + "-" + batchKey}
                              style={{
                                width: 180,
                                justifyContent: "center",
                                alignItems: "center",
                                borderRightWidth: 1,
                                borderColor: isDark ? "#4B5563" : "#D1D5DB",
                                paddingVertical: 12,
                                paddingHorizontal: 8,
                              }}
                            >
                              <Text
                                style={{
                                  color: isDark ? "#F9FAFB" : "#1F2937",
                                  fontSize: 13,
                                  textAlign: "center",
                                  flexWrap: "wrap",
                                }}
                              >
                                {getParameterValue(batchKey, param)}
                              </Text>
                            </View>
                          ))}
                        </View>
                      ))}
                    </View>
                  </ScrollView>
                </View>

                <TouchableOpacity
                  style={{
                    marginTop: 16,
                    backgroundColor: "#3B82F6",
                    paddingVertical: 12,
                    borderRadius: 8,
                    alignItems: "center",
                  }}
                  onPress={downloadExcel}
                >
                  <Text
                    style={{ color: "#fff", fontWeight: "bold", fontSize: 16 }}
                  >
                    Download Table as Excel
                  </Text>
                </TouchableOpacity>
              </>
            )}

          {/* {parameterNames.length > 0 && batchNames.length > 0 && (
            <View style={{ paddingHorizontal: 16, marginTop: 24 }}>
              <Text
                style={{ fontSize: 16, fontWeight: "bold", marginBottom: 8 }}
              >
                Ask a question about this table using GenAI
              </Text>
              <TextInput
                style={{
                  width: "100%",
                  padding: 8,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: "#D1D5DB",
                  marginBottom: 8,
                  backgroundColor: isDark ? "#23272f" : "#fff",
                  color: isDark ? "#fff" : "#222",
                }}
                multiline
                numberOfLines={3}
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Write your query"
                onSubmitEditing={analyzeTableByGenAI}
                returnKeyType="done"
              />
              <TouchableOpacity
                style={{
                  backgroundColor: "#3B82F6",
                  paddingVertical: 12,
                  borderRadius: 8,
                  alignItems: "center",
                  flexDirection: "row",
                  justifyContent: "center",
                }}
                onPress={analyzeTableByGenAI}
                disabled={genAILoader}
              >
                <Text
                  style={{ color: "#fff", fontWeight: "bold", fontSize: 16 }}
                >
                  Analyze Table
                </Text>
                <Ionicons
                  name="arrow-forward"
                  size={20}
                  color="#fff"
                  style={{ marginLeft: 8 }}
                />
              </TouchableOpacity>
              {genAILoader && (
                <ActivityIndicator
                  style={{ marginTop: 16 }}
                  size="large"
                  color="#3B82F6"
                />
              )}
              {genAIResult && (
                <View
                  style={{
                    marginTop: 32,
                    backgroundColor: "#fff",
                    borderRadius: 16,
                    padding: 16,
                    shadowColor: "#8AA5EA",
                    shadowOpacity: 0.25,
                    shadowRadius: 12,
                    elevation: 4,
                  }}
                >
                  <View
                    style={{
                      paddingVertical: 4,
                      paddingHorizontal: 24,
                      backgroundColor: "#005de9",
                      borderRadius: 16,
                      alignSelf: "flex-start",
                      marginBottom: 8,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 17,
                        color: "#fff",
                        fontWeight: "bold",
                      }}
                    >
                      GenAI Result
                    </Text>
                  </View>
                  <Text style={{ fontSize: 14, color: "#222" }}>
                    {genAIResult}
                  </Text>
                </View>
              )}
            </View>
          )} */}

          {showResults && !batchNumber && (
            <View
              className={`mt-6 mb-0 p-4 rounded-lg ${
                isDark ? "bg-secondary-800" : "bg-white"
              }`}
              style={styles.cardShadow}
            >
              <Text
                className={`text-base text-center ${
                  isDark ? "text-white" : "text-secondary-900"
                }`}
              >
                No batch information was found in this image. Please try with a
                different image.
              </Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  headerShadow: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  cardShadow: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
});
