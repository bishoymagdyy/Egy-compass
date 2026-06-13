/**
 * Localization Utility
 * Helps flatten translation arrays into top-level fields based on user preference.
 */

/**
 * Localizes a single document or a plain object
 * @param {Object} doc - The Mongoose document or plain JS object
 * @param {String} lang - The target language code (e.g., 'AR', 'FR')
 * @returns {Object} - The localized object
 */
const localize = (doc, lang = 'EN') => {
  if (!doc) return doc;

  // Convert Mongoose document to plain object if necessary
  const obj = doc.toObject ? doc.toObject() : { ...doc };

  if (!obj.translations || !Array.isArray(obj.translations)) return obj;

  // Find the matching translation
  const translation = obj.translations.find(t => t.languageCode === lang.toUpperCase());

  if (translation) {
    // 1. Success: Use the requested language
    if (translation.localizedName) obj.name = translation.localizedName;
    if (translation.localizedTitle) obj.title = translation.localizedTitle;
    if (translation.localizedDescription) obj.description = translation.localizedDescription;
    if (translation.localizedBio) obj.bio = translation.localizedBio;
    if (translation.localizedOpeningHours) obj.openingHours = translation.localizedOpeningHours;
  } else {
    // 2. Fallback: Try English
    const english = obj.translations.find(t => t.languageCode === 'EN');
    if (english) {
      if (english.localizedName) obj.name = english.localizedName;
      if (english.localizedTitle) obj.title = english.localizedTitle;
      if (english.localizedDescription) obj.description = english.localizedDescription;
      if (english.localizedBio) obj.bio = english.localizedBio;
      if (english.localizedOpeningHours) obj.openingHours = english.localizedOpeningHours;
    } 
    // 3. Final Fallback: Do nothing. 
    // The root properties (name, description) are already in English.
    // We shouldn't overwrite them with a random language (e.g., Arabic) just because it's the first in the array.
  }

  return obj;
};

/**
 * Localizes an array of documents
 */
const localizeArray = (arr, lang = 'EN') => {
  if (!arr || !Array.isArray(arr)) return arr;
  return arr.map(item => localize(item, lang));
};

module.exports = {
  localize,
  localizeArray
};
