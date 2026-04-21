const Company = require('../models/Company');
const Lead = require('../models/Lead');

// @desc  Get all companies
// @route GET /api/companies
// @access Private
const getCompanies = async (req, res) => {
  try {
    const companies = await Company.find().sort({ createdAt: -1 });
    res.json(companies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Get single company with associated leads
// @route GET /api/companies/:id
// @access Private
const getCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) return res.status(404).json({ message: 'Company not found' });

    const leads = await Lead.find({ company: req.params.id, isDeleted: false })
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });

    res.json({ company, leads });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Create company
// @route POST /api/companies
// @access Private
const createCompany = async (req, res) => {
  try {
    const { name, industry, location, website, phone, description } = req.body;
    if (!name) return res.status(400).json({ message: 'Company name is required' });

    const company = await Company.create({ name, industry, location, website, phone, description });
    res.status(201).json(company);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Update company
// @route PUT /api/companies/:id
// @access Private
const updateCompany = async (req, res) => {
  try {
    const company = await Company.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!company) return res.status(404).json({ message: 'Company not found' });
    res.json(company);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getCompanies, getCompany, createCompany, updateCompany };
