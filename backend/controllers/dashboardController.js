const Lead = require('../models/Lead');
const Task = require('../models/Task');

// @desc  Get dashboard stats via aggregation
// @route GET /api/dashboard/stats
// @access Private
const getDashboardStats = async (req, res) => {
  try {
    // Lead stats
    const leadStats = await Lead.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: null,
          totalLeads: { $sum: 1 },
          qualifiedLeads: {
            $sum: { $cond: [{ $eq: ['$status', 'Qualified'] }, 1, 0] }
          }
        }
      }
    ]);

    // Task stats
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const taskStats = await Task.aggregate([
      {
        $group: {
          _id: null,
          totalTasks: { $sum: 1 },
          completedTasks: {
            $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] }
          },
          tasksDueToday: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ['$dueDate', today] },
                    { $lt: ['$dueDate', tomorrow] }
                  ]
                },
                1,
                0
              ]
            }
          }
        }
      }
    ]);

    const leads = leadStats[0] || { totalLeads: 0, qualifiedLeads: 0 };
    const tasks = taskStats[0] || { totalTasks: 0, completedTasks: 0, tasksDueToday: 0 };

    res.json({
      totalLeads: leads.totalLeads,
      qualifiedLeads: leads.qualifiedLeads,
      tasksDueToday: tasks.tasksDueToday,
      completedTasks: tasks.completedTasks
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getDashboardStats };
