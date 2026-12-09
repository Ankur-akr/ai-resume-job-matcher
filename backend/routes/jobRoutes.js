const express = require('express');
const multer = require('multer');
const { initData, matchResume } = require('../controllers/jobController');

const router = express.Router();

// Configure multer for memory storage (we'll extract text without saving to disk)
const upload = multer({ storage: multer.memoryStorage() });

// GET /init - Initialize Endee database with job data
router.get('/init', initData);

// POST /match - Match a resume against jobs (accepts 'resume' file or 'resumeText')
router.post('/match', upload.single('resume'), matchResume);

module.exports = router;
