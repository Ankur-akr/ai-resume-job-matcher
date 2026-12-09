const axios = require('axios');
const msgpack = require('@msgpack/msgpack');

const ENDEE_URL = 'http://localhost:8080/api/v1';

/**
 * Initializes the Endee vector database collection if it does not exist.
 * @param {string} collection - The collection name.
 * @param {number} vectorDimension - The size of the vectors.
 */
const initCollection = async (collection, vectorDimension = 1536) => {
  try {
    // Check if collection exists
    const listRes = await axios.get(`${ENDEE_URL}/index/list`);
    const indexes = listRes.data.indexes || [];
    
    const exists = indexes.some(idx => idx.name === collection);
    
    if (exists) {
      console.log(`Collection '${collection}' already exists.`);
      return;
    }

    console.log(`Creating collection '${collection}'...`);
    await axios.post(`${ENDEE_URL}/index/create`, {
      index_name: collection,
      dim: vectorDimension,
      space_type: "cosine",
      M: 16,
      ef_con: 200
    });
    console.log(`Collection '${collection}' created successfully.`);
    
  } catch (error) {
    console.error(`Error initializing collection '${collection}':`, error.message);
    throw error;
  }
};

/**
 * Inserts a single vector into the specified collection.
 * @param {string} collection - The collection name.
 * @param {string|number} id - The unique ID for the point.
 * @param {number[]} vector - The embedding vector.
 * @param {Object} metadata - Metadata payload to store alongside the vector.
 */
const insertVector = async (collection, id, vector, metadata) => {
  try {
    const payload = {
      id: id.toString(),
      vector: vector,
      meta: JSON.stringify(metadata)
    };
    
    const response = await axios.post(`${ENDEE_URL}/index/${collection}/vector/insert`, payload);
    return response.data;
  } catch (error) {
    console.error("Error inserting vector:", error.message);
    if (error.response && error.response.data) {
        console.error("Endee Response:", JSON.stringify(error.response.data));
    }
    throw error;
  }
};

/**
 * Searches the collection for the closest vectors.
 * @param {string} collection - The collection name.
 * @param {number[]} queryVector - The embedding vector to search with.
 * @param {number} topK - The number of top results to return.
 */
const searchVector = async (collection, queryVector, topK = 3) => {
  try {
    const payload = {
      k: topK,
      vector: queryVector
    };
    
    // Search returns application/msgpack
    const response = await axios.post(`${ENDEE_URL}/index/${collection}/search`, payload, {
      responseType: 'arraybuffer'
    });
    
    const decoded = msgpack.decode(response.data);
    
    // decoded is an array of results if it's a VectorResult, or an array containing the results array
    let resultsArray = [];
    if (Array.isArray(decoded)) {
      if (decoded.length > 0 && Array.isArray(decoded[0]) && typeof decoded[0][0] === 'number') {
        // It's already the array of VectorResults: [[sim, id, meta...], ...]
        resultsArray = decoded;
      } else if (decoded.length > 0 && Array.isArray(decoded[0])) {
        // It's the ResultSet wrapper: [ [[sim, id, meta...], ...] ]
        resultsArray = decoded[0];
      }
    }
    
    return resultsArray.map(r => {
      // r is an array: [similarity, id, meta, filter, norm, vector]
      const similarity = r[0];
      const id = r[1];
      const metaObj = r[2]; // Buffer
      
      let payload = {};
      if (metaObj) {
        try {
          const metaString = Buffer.from(metaObj).toString('utf-8');
          payload = JSON.parse(metaString);
        } catch(e) {
          console.error("Error parsing meta:", e);
        }
      }
      return {
        id: id,
        score: similarity,
        payload: payload
      };
    });
  } catch (error) {
    console.error("Error searching vector:", error.message);
    if (error.response && error.response.data) {
        console.error("Endee Response (Buffer length):", error.response.data.length);
    }
    throw error;
  }
};

module.exports = {
  initCollection,
  insertVector,
  searchVector
};
