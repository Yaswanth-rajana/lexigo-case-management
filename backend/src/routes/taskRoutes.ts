import express from 'express';
import Task from '../models/Task';
import Case from '../models/Case';

const router = express.Router();

const formatError = (message: string) => {
  return { error: { message } };
};



// POST /api/cases/:caseId/tasks
router.post('/cases/:caseId/tasks', async (req, res) => {
  try {
    const { caseId } = req.params;
    const { title, dueDate, ownerName } = req.body;

    // Validation
    if (!title) return res.status(400).json(formatError('Task title is required'));
    if (!dueDate) return res.status(400).json(formatError('Due date is required'));
    if (!ownerName) return res.status(400).json(formatError('Owner name is required'));
    
    // ✅ IMPROVEMENT: Validate dueDate is not in past
    const taskDueDate = new Date(dueDate);
    if (isNaN(taskDueDate.getTime())) {
      return res.status(400).json(formatError('Invalid due date format'));
    }
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (taskDueDate < today) {
      return res.status(400).json(formatError('Due date cannot be in the past'));
    }
    
    const caseExists = await Case.findById(caseId);
    if (!caseExists) {
      return res.status(404).json(formatError('Case not found'));
    }
    
    const task = new Task({ ...req.body, caseId });
    await task.save();
    res.status(201).json(task);
  } catch (error: any) {
    if (error.name === 'ValidationError') {
      return res.status(400).json(formatError(error.message));
    }
    res.status(500).json(formatError('Internal server error'));
  }
});

// GET /api/cases/:caseId/tasks
router.get('/cases/:caseId/tasks', async (req, res) => {
  try {
    const { caseId } = req.params;
    const tasks = await Task.find({ caseId }).sort({ dueDate: 1 });
    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json(formatError('Internal server error'));
  }
});

// PUT /api/tasks/:id
router.put('/tasks/:id', async (req, res) => {
  try {
    const { title, dueDate } = req.body;

    // Validation
    if (title !== undefined && !title) {
      return res.status(400).json(formatError('Task title is required'));
    }

    // ✅ IMPROVEMENT: Validate dueDate is not in past
    if (dueDate) {
      const taskDueDate = new Date(dueDate);
      if (isNaN(taskDueDate.getTime())) {
        return res.status(400).json(formatError('Invalid due date format'));
      }
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (taskDueDate < today) {
        return res.status(400).json(formatError('Due date cannot be in the past'));
      }
    }
    
    const task = await Task.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json(formatError('Task not found'));
    res.status(200).json(task);
  } catch (error: any) {
    if (error.name === 'ValidationError') {
      return res.status(400).json(formatError(error.message));
    }
    res.status(500).json(formatError('Internal server error'));
  }
});

// DELETE /api/tasks/:id
router.delete('/tasks/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json(formatError('Task not found'));
    res.status(200).json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json(formatError('Internal server error'));
  }
});

// PATCH /api/tasks/:id/status (Your existing code - already perfect!)
router.patch('/tasks/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!status || !['Pending', 'Completed'].includes(status)) {
      return res.status(400).json(formatError('Invalid status. Must be Pending or Completed'));
    }
    
    const task = await Task.findByIdAndUpdate(
      req.params.id, 
      { status }, 
      { new: true }
    );
    if (!task) return res.status(404).json(formatError('Task not found'));
    res.status(200).json(task);
  } catch (error) {
    res.status(500).json(formatError('Internal server error'));
  }
});

// DELETE /api/cases/:caseId/tasks - Delete all tasks for a case
router.delete('/cases/:caseId/tasks', async (req, res) => {
  try {
    await Task.deleteMany({ caseId: req.params.caseId });
    res.status(200).json({ message: 'All tasks deleted for this case' });
  } catch (error) {
    res.status(500).json(formatError('Internal server error'));
  }
});

export default router;