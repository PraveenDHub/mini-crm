/**
 * Seed Script — run once to create admin user and sample data
 * Usage: node seed.js
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config();

const User = require('./models/User');
const Company = require('./models/Company');
const Lead = require('./models/Lead');
const Task = require('./models/Task');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing
  await User.deleteMany({});
  await Company.deleteMany({});
  await Lead.deleteMany({});
  await Task.deleteMany({});

  // Users
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@minicrm.com',
    password: 'Admin@123',
    role: 'admin',
  });

  const sales = await User.create({
    name: 'John Sales',
    email: 'john@minicrm.com',
    password: 'John@123',
    role: 'sales',
  });

  console.log('✅ Users created');

  // Companies
  const companies = await Company.insertMany([
    { name: 'ABC Corp', industry: 'IT', location: 'Chennai', website: 'https://abccorp.com', phone: '+91-9000000001' },
    { name: 'Tech Solutions', industry: 'Software', location: 'Bangalore', website: 'https://techsol.com', phone: '+91-9000000002' },
    { name: 'Global Retail', industry: 'Retail', location: 'Mumbai', website: 'https://globalretail.com', phone: '+91-9000000003' },
  ]);

  console.log('✅ Companies created');

  // Leads
  const leadData = [
    { name: 'Ravi Kumar', email: 'ravi@mail.com', phone: '+91-9111111111', status: 'New', assignedTo: admin._id, company: companies[0]._id },
    { name: 'Priya Shah', email: 'priya@mail.com', phone: '+91-9222222222', status: 'Contacted', assignedTo: sales._id, company: companies[1]._id },
    { name: 'Amit Patel', email: 'amit@mail.com', phone: '+91-9333333333', status: 'Qualified', assignedTo: sales._id, company: companies[2]._id },
    { name: 'Sneha Iyer', email: 'sneha@mail.com', phone: '+91-9444444444', status: 'Lost', assignedTo: admin._id, company: companies[0]._id },
    { name: 'Vikram Nair', email: 'vikram@mail.com', phone: '+91-9555555555', status: 'Won', assignedTo: sales._id, company: companies[1]._id },
    { name: 'Kavya Rao', email: 'kavya@mail.com', phone: '+91-9666666666', status: 'New', assignedTo: admin._id, company: companies[2]._id },
  ];

  const leads = await Lead.insertMany(leadData);
  console.log('✅ Leads created');

  // Tasks
  const today = new Date();
  const tomorrow = new Date(today.getTime() + 86400000);

  await Task.insertMany([
    { title: 'Follow-up Call', description: 'Call Ravi to discuss requirements', lead: leads[0]._id, assignedTo: sales._id, createdBy: admin._id, dueDate: today, status: 'Pending' },
    { title: 'Send Proposal', description: 'Email proposal to Priya', lead: leads[1]._id, assignedTo: sales._id, createdBy: admin._id, dueDate: tomorrow, status: 'In Progress' },
    { title: 'Contract Review', description: 'Review contract with Amit', lead: leads[2]._id, assignedTo: admin._id, createdBy: admin._id, dueDate: today, status: 'Completed' },
    { title: 'Demo Scheduling', description: 'Schedule product demo for Kavya', lead: leads[5]._id, assignedTo: sales._id, createdBy: admin._id, dueDate: tomorrow, status: 'Pending' },
  ]);

  console.log('✅ Tasks created');
  console.log('\n🎉 Seed complete!');
  console.log('   admin@minicrm.com / Admin@123');
  console.log('   john@minicrm.com  / John@123');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
