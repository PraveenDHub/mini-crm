const express = require('express');
const router = express.Router();
const { getCompanies, getCompany, createCompany, updateCompany } = require('../controllers/companyController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getCompanies);
router.get('/:id', getCompany);
router.post('/', createCompany);
router.put('/:id', updateCompany);

module.exports = router;
