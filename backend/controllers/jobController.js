const fs = require('fs');
const path = require('path');
const PDFParser = require("pdf2json");
const { getEmbedding, VECTOR_DIMENSION } = require('../embeddingService');
const { initCollection, insertVector, searchVector } = require('../endeeService');
const { extractSkills, getMissingSkills } = require('../utils/skillExtractor');
const { extractSkillsWithFallback, generateExplanationWithFallback } = require('../llmService');

const COLLECTION_NAME = "jobs";

const extractTextFromPDF = (buffer) => {
  return new Promise((resolve, reject) => {
    const pdfParser = new PDFParser(null, 1);
    pdfParser.on("pdfParser_dataError", errData => reject(errData.parserError));
    pdfParser.on("pdfParser_dataReady", () => {
      resolve(pdfParser.getRawTextContent());
    });
    pdfParser.parseBuffer(buffer);
  });
};

/**
 * Initializes the Endee vector database with jobs from jobs.json.
 */
const initData = async (req, res) => {
  try {
    // 1. Initialize Collection
    await initCollection(COLLECTION_NAME, VECTOR_DIMENSION);

    // 2. Read jobs.json
    const jobsPath = path.join(__dirname, '../jobs.json');
    const jobsData = JSON.parse(fs.readFileSync(jobsPath, 'utf-8'));

    let count = 0;

    // 3. Insert each job into Endee
    for (const job of jobsData) {
      // Create a combined text representation of the job for embedding
      const textToEmbed = `${job.title}. Skills: ${job.skills}`;
      
      const vector = await getEmbedding(textToEmbed);
      
      await insertVector(COLLECTION_NAME, parseInt(job.id), vector, job);
      count++;
    }

    res.status(200).json({ message: `Successfully inserted ${count} jobs into Endee DB.` });
  } catch (error) {
    console.error("Error in initData:", error);
    res.status(500).json({ error: "Failed to initialize job data." });
  }
};

/**
 * Matches a resume against the jobs in Endee vector database.
 */
const matchResume = async (req, res) => {
  try {
    let resumeText = req.body.resumeText || "";

    // If a file was uploaded, extract text from the PDF buffer
    if (req.file) {
      if (req.file.mimetype !== 'application/pdf') {
        return res.status(400).json({ error: "Only PDF files are supported." });
      }
      resumeText = await extractTextFromPDF(req.file.buffer);
    }
    
    if (!resumeText || !resumeText.trim()) {
      return res.status(400).json({ error: "Please provide resumeText or upload a PDF resume." });
    }

    // 1. Generate embedding for resume
    const queryVector = await getEmbedding(resumeText);

    // 2. Search Endee DB
    const searchResults = await searchVector(COLLECTION_NAME, queryVector, 3);

    // 3. Process skills gap using LLM Fallback Service
    const userSkills = await extractSkillsWithFallback(resumeText);
    
    const formattedResults = await Promise.all(searchResults.map(async result => {
      const job = result.payload;
      const jobSkills = extractSkills(job.skills);
      
      const missingSkills = getMissingSkills(jobSkills, userSkills);
      
      const matchScore = result.score !== undefined ? result.score : 0;
      const matchPercentage = Math.max(0, Math.min(100, Math.round(matchScore * 100)));

      // Generate Explanation using LLM Fallback Service
      const explanation = await generateExplanationWithFallback(userSkills, jobSkills, matchPercentage);

      return {
        job: job.title,
        match: `${matchPercentage}%`,
        missing_skills: missingSkills,
        explanation: explanation
      };
    }));

    // 4. Sort by highest match if not already sorted
    formattedResults.sort((a, b) => parseInt(b.match) - parseInt(a.match));

    res.status(200).json(formattedResults);
  } catch (error) {
    console.error("Error in matchResume:", error);
    res.status(500).json({ error: error.message || "Failed to match resume." });
  }
};

module.exports = {
  initData,
  matchResume
};
