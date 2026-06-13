/**
 * Helper utility to strip undefined, null, or empty string values from an object.
 * This is useful for passing clean filter objects to Axios GET requests without polluting the URL.
 * 
 * @param {Object} obj The object to clean
 * @returns {Object} A new object with only truthy/valid values
 */
export const removeEmptyParams = (obj) => {
  if (!obj) return {};
  
  return Object.fromEntries(
    Object.entries(obj).filter(([_, value]) => {
      // Keep booleans (even false), numbers (even 0), and non-empty strings/objects
      return value !== undefined && value !== null && value !== "";
    })
  );
};
