/**
 * Custom TF-IDF & Cosine Similarity NLP Engine
 * Built organically for Graduation Project Requirements.
 */

// Basic English Stop Words to filter out "noise" from the AI math
const STOP_WORDS = new Set([
  'the', 'is', 'at', 'which', 'on', 'and', 'a', 'an', 'in', 'of', 'for', 'to', 'with', 'as', 'by', 'this', 'that', 'it'
]);

/**
 * 1. Tokenizer
 * Normalizes text, removes punctuation, breaks string into an array of meaningful words.
 */
const tokenize = (text) => {
  if (!text) return [];
  const cleanStr = text.toLowerCase().replace(/[^a-z0-9\s]/g, '');
  const words = cleanStr.split(/\s+/);
  return words.filter(word => word.length > 2 && !STOP_WORDS.has(word));
};

/**
 * 2. Term Frequency (TF)
 * Calculates the prevalence of each word within a specific document (Landmark).
 * Formula: (Number of times word appears in document) / (Total words in document)
 */
const calculateTF = (tokens) => {
  const tf = {};
  if (tokens.length === 0) return tf;

  const totalWords = tokens.length;
  tokens.forEach(token => {
    tf[token] = (tf[token] || 0) + 1;
  });

  for (let key in tf) {
    tf[key] = tf[key] / totalWords;
  }
  return tf;
};

/**
 * 3. Inverse Document Frequency (IDF)
 * Diminishes the weight of terms that occur very frequently across the entire database.
 * Elevates the weight of rare, unique terms (e.g., "hieroglyphics").
 * Formula: log_e(Total number of documents / Number of documents containing the term)
 */
const calculateIDF = (tokenizedDocuments) => {
  const idf = {};
  const totalDocs = tokenizedDocuments.length;

  tokenizedDocuments.forEach(docTokens => {
    // Determine unique words in this specific document
    const uniqueTokens = new Set(docTokens);
    uniqueTokens.forEach(token => {
      idf[token] = (idf[token] || 0) + 1;
    });
  });

  // Apply log transformation
  for (let key in idf) {
    idf[key] = Math.log(totalDocs / idf[key]);
  }
  return idf;
};

/**
 * 4. Generate Vectors (TF x IDF)
 * Transforms every text string into a mathematical numeric array (Vector).
 */
const vectorize = (documents) => {
  // documents = [{ id: "xyz", text: "ancient tomb...", tokens: [...] }, ...]

  const idfMappings = calculateIDF(documents.map(d => d.tokens));
  const uniqueVocabulary = Object.keys(idfMappings);

  return documents.map(doc => {
    const tfMappings = calculateTF(doc.tokens);

    // Create the high-dimensional Vector
    const vector = uniqueVocabulary.map(word => {
      const tf = tfMappings[word] || 0;
      const idf = idfMappings[word] || 0;
      return tf * idf;
    });

    return { ...doc, vector };
  });
};

/**
 * 5. Cosine Similarity Formula
 * Calculates the exact angle mathematically between two Vectors.
 * Score 1.0 means Identical. Score 0.0 means completely Orthogonal (Different).
 */
const cosineSimilarity = (vecA, vecB) => {
  if (vecA.length === 0 || vecB.length === 0) return 0;

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += Math.pow(vecA[i], 2);
    normB += Math.pow(vecB[i], 2);
  }

  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
};

module.exports = {
  tokenize,
  vectorize,
  cosineSimilarity
};
