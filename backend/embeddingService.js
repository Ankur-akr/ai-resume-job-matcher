/**
 * Embedding Service
 * Currently generates a dummy random vector for testing purposes.
 * Can be replaced with an actual AI embedding API (like OpenAI) later.
 */

const VECTOR_DIMENSION = 1536; // Matching OpenAI's standard text-embedding-ada-002 dimension

/**
 * Generates an embedding for a given text.
 * @param {string} text - The input text to embed.
 * @returns {number[]} The vector representation.
 */
const getEmbedding = async (text) => {
  // Simulating an API call delay
  await new Promise(resolve => setTimeout(resolve, 100));
  
  // Create a dummy random vector
  const vector = Array.from({ length: VECTOR_DIMENSION }, () => Math.random());
  
  // Optionally normalize the vector so that dot product == cosine similarity
  const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
  return vector.map(val => val / magnitude);
};

module.exports = { getEmbedding, VECTOR_DIMENSION };
