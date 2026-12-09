const Groq = require('groq-sdk');
require('dotenv').config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const FALLBACK_SKILLS = ["java", "python", "react", "node", "sql", "spring boot", "javascript", "css", "machine learning", "pandas", "tensorflow", "rest apis", "mysql"];

/**
 * Wraps a promise with a timeout
 */
const withTimeout = (promise, ms) => {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('LLM Timeout')), ms);
    promise
      .then(value => {
        clearTimeout(timer);
        resolve(value);
      })
      .catch(reason => {
        clearTimeout(timer);
        reject(reason);
      });
  });
};

/**
 * Extracts skills from resume text.
 * TRY: LLM extraction
 * FALLBACK: Rule-based extraction
 */
const extractSkillsWithFallback = async (text) => {
  try {
    if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY === 'your_groq_api_key_here') {
      throw new Error("Groq API key not configured");
    }

    const prompt = `Extract a list of technical skills from the following resume text. 
    Return ONLY a raw JSON array of strings, with no markdown formatting, no explanation, and no backticks.
    Example: ["Java", "Spring Boot", "React"]
    
    Resume Text:
    ${text}`;

    const llmPromise = groq.chat.completions.create({
      messages: [{ role: "user", content: prompt }],
      model: "llama-3.1-8b-instant", // Fast and capable for extraction
      temperature: 0.1,
    });

    // 5 second timeout for LLM
    const chatCompletion = await withTimeout(llmPromise, 5000);
    const content = chatCompletion.choices[0]?.message?.content?.trim();
    
    // Clean up potential markdown formatting if the model still adds it
    let jsonStr = content;
    if (jsonStr.startsWith('```json')) jsonStr = jsonStr.replace(/```json/g, '').replace(/```/g, '').trim();
    if (jsonStr.startsWith('```')) jsonStr = jsonStr.replace(/```/g, '').trim();

    const skills = JSON.parse(jsonStr);
    
    if (!Array.isArray(skills)) {
      throw new Error("Invalid JSON structure: not an array");
    }

    return skills.map(s => s.trim());
  } catch (error) {
    console.warn(`[LLM Fallback Triggered - Skill Extraction] Reason: ${error.message}`);
    
    // Fallback: rule-based extraction
    const extracted = new Set();
    const lowerText = text.toLowerCase();
    
    // 1. Match against predefined keywords
    FALLBACK_SKILLS.forEach(skill => {
      if (lowerText.includes(skill)) {
        extracted.add(skill.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '));
      }
    });

    // 2. Simple split by comma for apparent lists
    const commaSplit = text.split(',');
    if (commaSplit.length > 2) {
      commaSplit.forEach(item => {
        const cleaned = item.trim().replace(/[\n\r]/g, '');
        if (cleaned && cleaned.length < 30) {
          extracted.add(cleaned.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' '));
        }
      });
    }

    return Array.from(extracted);
  }
};

/**
 * Generates an explanation for the job match.
 * TRY: LLM explanation
 * FALLBACK: Template explanation
 */
const generateExplanationWithFallback = async (resumeSkills, jobSkills, matchScore) => {
  const commonSkills = resumeSkills.filter(s => jobSkills.some(js => js.toLowerCase() === s.toLowerCase()));
  const missingSkills = jobSkills.filter(js => !resumeSkills.some(s => s.toLowerCase() === js.toLowerCase()));

  try {
    if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY === 'your_groq_api_key_here') {
      throw new Error("Groq API key not configured");
    }

    const prompt = `You are an AI career advisor. The user has a ${matchScore}% match with a job.
    User's matching skills: ${commonSkills.join(", ")}
    User's missing skills: ${missingSkills.join(", ")}
    
    Write a very short (2-3 sentences), encouraging explanation of why they match this job and what they should learn next.
    Do not use markdown. Just return the plain text.`;

    const llmPromise = groq.chat.completions.create({
      messages: [{ role: "user", content: prompt }],
      model: "llama-3.1-8b-instant", 
      temperature: 0.7,
    });

    const chatCompletion = await withTimeout(llmPromise, 5000);
    return chatCompletion.choices[0]?.message?.content?.trim();
    
  } catch (error) {
    console.warn(`[LLM Fallback Triggered - Explanation] Reason: ${error.message}`);
    
    // Fallback: template
    const commonStr = commonSkills.length > 0 ? commonSkills.join(", ") : "some basic requirements";
    const missingStr = missingSkills.length > 0 ? missingSkills.join(", ") : "nothing—you have all the required skills";
    
    return `You are a ${matchScore}% match. You have strong skills in ${commonStr}, but you may need to improve in ${missingStr}.`;
  }
};

module.exports = {
  extractSkillsWithFallback,
  generateExplanationWithFallback
};
