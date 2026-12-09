/**
 * Extracts skills from a comma-separated string and normalizes them.
 * @param {string} text - The input string containing skills.
 * @returns {string[]} An array of normalized skills.
 */
const extractSkills = (input) => {
  if (!input) return [];
  const items = Array.isArray(input) ? input : input.split(',');
  return items
    .map(skill => skill.trim().toLowerCase())
    .filter(skill => skill.length > 0);
};

/**
 * Compares two lists of skills and returns the missing ones.
 * @param {string[]} requiredSkills - The skills required for the job.
 * @param {string[]} providedSkills - The skills provided in the resume.
 * @returns {string[]} An array of missing skills.
 */
const getMissingSkills = (requiredSkills, providedSkills) => {
  const providedSet = new Set(providedSkills);
  return requiredSkills.filter(skill => !providedSet.has(skill));
};

module.exports = { extractSkills, getMissingSkills };
