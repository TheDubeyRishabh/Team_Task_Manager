const Task = require('../models/Task');
const Project = require('../models/Project');

const getTasks = async (req, res) => {
  try {
    const { projectId, status, priority, assignedTo } = req.query;
    const filter = {};

    if (projectId) filter.project = projectId;
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignedTo) filter.assignedTo = assignedTo;

    // Members only see tasks in their projects
    if (req.user.role !== 'admin') {
      const userProjects = await Project.find({ members: req.user._id }).select('_id');
      const projectIds = userProjects.map((p) => p._id);
      if (projectId) {
        if (!projectIds.some((id) => id.toString() === projectId)) {
          return res.status(403).json({ success: false, message: 'Access denied.' });
        }
      } else {
        filter.project = { $in: projectIds };
      }
    }

    const tasks = await Task.find(filter)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email')
      .populate('project', 'name color')
      .sort({ createdAt: -1 });

    res.json({ success: true, tasks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email')
      .populate('project', 'name color members');

    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

    if (req.user.role !== 'admin') {
      const isMember = task.project.members.some(
        (m) => m.toString() === req.user._id.toString()
      );
      if (!isMember) return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.json({ success: true, task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const createTask = async (req, res) => {
  try {
    const { title, description, project, assignedTo, status, priority, deadline, tags } = req.body;

    const proj = await Project.findById(project);
    if (!proj) return res.status(404).json({ success: false, message: 'Project not found.' });

    if (req.user.role !== 'admin') {
      const isMember = proj.members.some((m) => m.toString() === req.user._id.toString());
      if (!isMember) return res.status(403).json({ success: false, message: 'Not a project member.' });
    }

    const task = await Task.create({
      title,
      description,
      project,
      assignedTo: assignedTo || null,
      createdBy: req.user._id,
      status,
      priority,
      deadline,
      tags,
    });

    await task.populate('assignedTo', 'name email avatar');
    await task.populate('createdBy', 'name email');
    await task.populate('project', 'name color');

    res.status(201).json({ success: true, task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('project');
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

    // Members can only update status of their assigned tasks
    if (req.user.role !== 'admin') {
      const isOwner = task.project.owner.toString() === req.user._id.toString();
      const isAssigned = task.assignedTo?.toString() === req.user._id.toString();
      const isMember = task.project.members.some(
        (m) => m.toString() === req.user._id.toString()
      );

      if (!isMember) return res.status(403).json({ success: false, message: 'Access denied.' });

      // Members who are not project owner can only change status
      if (!isOwner && isAssigned) {
        const allowedFields = ['status'];
        Object.keys(req.body).forEach((key) => {
          if (!allowedFields.includes(key)) delete req.body[key];
        });
      } else if (!isOwner) {
        return res.status(403).json({ success: false, message: 'You can only update your assigned tasks.' });
      }
    }

    const updated = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email')
      .populate('project', 'name color');

    res.json({ success: true, task: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('project');
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

    if (req.user.role !== 'admin') {
      const isOwner = task.project.owner.toString() === req.user._id.toString();
      const isCreator = task.createdBy.toString() === req.user._id.toString();
      if (!isOwner && !isCreator) {
        return res.status(403).json({ success: false, message: 'Only task creator or project owner can delete.' });
      }
    }

    await task.deleteOne();
    res.json({ success: true, message: 'Task deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const filter = {};
    if (req.user.role !== 'admin') {
      const userProjects = await Project.find({ members: req.user._id }).select('_id');
      filter.project = { $in: userProjects.map((p) => p._id) };
    }

    const [total, done, inProgress, todo] = await Promise.all([
      Task.countDocuments(filter),
      Task.countDocuments({ ...filter, status: 'done' }),
      Task.countDocuments({ ...filter, status: 'in-progress' }),
      Task.countDocuments({ ...filter, status: 'todo' }),
    ]);

    const overdue = await Task.countDocuments({
      ...filter,
      status: { $ne: 'done' },
      deadline: { $lt: new Date() },
    });

    const recentTasks = await Task.find(filter)
      .populate('assignedTo', 'name email avatar')
      .populate('project', 'name color')
      .sort({ updatedAt: -1 })
      .limit(8);

    res.json({
      success: true,
      stats: { total, done, inProgress, todo, overdue },
      recentTasks,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask, getDashboardStats };
