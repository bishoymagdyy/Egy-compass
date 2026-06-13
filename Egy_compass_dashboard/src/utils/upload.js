/**
 * Raw programmatic ImageKit upload function.
 * Use this when you have a File object and want to upload it to the cloud 
 * WITHOUT using the <ImageUploader /> UI component.
 * 
 * @param {File} file - The raw File object from an <input type="file"> or dropzone
 * @param {string} folder - The destination folder in your ImageKit dashboard
 * @returns {Promise<string>} - Returns the uploaded image URL
 */
export const uploadToCloud = async (file, folder = "/egy-compass") => {
  try {
    // 1. Get temporary authentication signature from our secure backend API
    const authRes = await fetch("/api/imagekit/auth");
    if (!authRes.ok) throw new Error("Failed to authenticate with upload server.");
    
    const { signature, expire, token } = await authRes.json();

    // 2. Prepare the FormData payload exactly as ImageKit's REST API expects
    const formData = new FormData();
    formData.append("file", file);
    formData.append("fileName", file.name || "dashboard-upload.jpg");
    formData.append("folder", folder);
    formData.append("publicKey", process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY);
    formData.append("signature", signature);
    formData.append("expire", expire);
    formData.append("token", token);
    formData.append("useUniqueFileName", "true");

    // 3. Post to ImageKit's upload endpoint directly
    // The endpoint is typically https://upload.imagekit.io/api/v1/files/upload
    const uploadRes = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
      method: "POST",
      body: formData,
    });

    if (!uploadRes.ok) {
      const errorData = await uploadRes.json();
      throw new Error(errorData.message || "Failed to upload to ImageKit");
    }

    const { url } = await uploadRes.json();
    return url;
    
  } catch (error) {
    console.error("Cloud Upload Error:", error);
    throw error; // Re-throw so the calling component can catch it and show a toast
  }
};
