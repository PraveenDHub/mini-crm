const Task = require('../models/Task');

// @desc  Get all tasks
// @route GET /api/tasks
// @access Private
const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find()
      .populate('lead', 'name email')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Create task
// @route POST /api/tasks
// @access Private
const createTask = async (req, res) => {
  try {
    const { title, description, lead, assignedTo, dueDate, status } = req.body;

    if (!title || !lead || !assignedTo) {
      return res.status(400).json({ message: 'Title, lead, and assignedTo are required' });
    }

    const task = await Task.create({
      title,
      description,
      lead,
      assignedTo,
      dueDate,
      status,
      createdBy: req.user._id
    });

    const populated = await task.populate([
      { path: 'lead', select: 'name email' },
      { path: 'assignedTo', select: 'name email' },
      { path: 'createdBy', select: 'name' }
    ]);

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Update task status
// @route PUT /api/tasks/:id
// @access Private — only the assigned user can update status
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    // Authorization: only assigned user OR admin can update task status
    const isAssigned = task.assignedTo.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isAssigned && !isAdmin) {
      return res.status(403).json({
        message: 'Access denied: only the assigned user or admin can update this task'
      });
    }

    const updated = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    })
      .populate('lead', 'name email')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name');

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Delete task
// @route DELETE /api/tasks/:id
// @access Private
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getTasks, createTask, updateTask, deleteTask };
