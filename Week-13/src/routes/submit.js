const express = require('express');
const { submitProblem } = require('../controllers/submitController');
const router = express.Router();
router.post('/', submitProblem);
module.exports = router;
