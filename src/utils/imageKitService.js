/**
 * ImageKit Service - Handles image URLs and uploads
 *
 * This service provides utilities for:
 * 1. Generating ImageKit URLs
 * 2. Adding transformations to images
 * 3. Uploading images via backend API
 */

// Get ImageKit endpoint from environment variables
const getImageKitEndpoint = () => {
  return (
    import.meta.env.VITE_IMAGE_KIT_URL_END_POINT ||
    import.meta.env.IMAGE_KIT_URL_END_POINT ||
    "https://ik.imagekit.io/wc2xqf77k"
  );
};

/**
 * Get ImageKit URL for a file
 * @param {string} filePath - Path to file in ImageKit
 * @returns {string} Full ImageKit URL
 */
export const getImageKitUrl = (filePath) => {
  const endpoint = getImageKitEndpoint();
  return `${endpoint}/${filePath}`;
};

/**
 * Get ImageKit URL with transformations
 * @param {string} filePath - Path to file in ImageKit
 * @param {Object} transformation - ImageKit transformation parameters
 * @returns {string} URL with transformations
 */
export const getImageKitUrlWithTransform = (filePath, transformation = {}) => {
  const endpoint = getImageKitEndpoint();
  const defaultTransform = {
    width: 400,
    height: 300,
    fit: "contain",
    quality: 80,
    ...transformation,
  };

  const transformStr = Object.entries(defaultTransform)
    .map(([key, value]) => `${key}-${value}`)
    .join(",");

  return `${endpoint}${transformStr ? `/tr:${transformStr}` : ""}/${filePath}`;
};

/**
 * Upload image to backend which forwards to ImageKit
 * @param {File} file - The image file to upload
 * @param {string} fileName - Name for the file
 * @returns {Promise<Object>} Upload response
 */
export const uploadImageToBackend = async (file, fileName) => {
  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("fileName", fileName || file.name);
    formData.append("folder", "/logos");
    formData.append("tags", "homepage-hero");

    const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
    const response = await fetch(`${apiUrl}/upload/image`, {
      method: "POST",
      body: formData,
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.statusText}`);
    }

    const data = await response.json();
    return {
      success: true,
      url: data.url,
      fileId: data.fileId,
      fullResponse: data,
    };
  } catch (error) {
    console.error("Upload error:", error);
    return {
      success: false,
      error: error.message,
    };
  }
};

export default {
  getImageKitUrl,
  getImageKitUrlWithTransform,
  uploadImageToBackend,
};
