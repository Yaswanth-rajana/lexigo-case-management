import express from 'express';
import Case from '../models/Case';
import Task from '../models/Task';

const router = express.Router();

const formatError = (message: string) => {
  return { error: { message } };
};

// POST /api/cases - Create case
router.post('/cases', async (req, res) => {
  try {
    const { caseTitle, clientName, courtName, caseType, nextHearingDate } = req.body;

    // Validation
    if (!caseTitle || caseTitle.trim().length < 3) {
      return res.status(400).json(formatError('Case title must be at least 3 characters'));
    }
    if (!clientName) return res.status(400).json(formatError('Client name is required'));
    if (!courtName) return res.status(400).json(formatError('Court name is required'));
    if (!caseType) return res.status(400).json(formatError('Case type is required'));
    
    if (nextHearingDate && isNaN(new Date(nextHearingDate).getTime())) {
      return res.status(400).json(formatError('Invalid hearing date'));
    }
    
    const newCase = new Case(req.body);
    await newCase.save();
    res.status(201).json(newCase);
  } catch (error: any) {
    if (error.name === 'ValidationError') {
      return res.status(400).json(formatError(error.message));
    }
    res.status(500).json(formatError('Internal server error'));
  }
});

// GET /api/cases - Get all cases
router.get('/cases', async (req, res) => {
  try {
    const cases = await Case.find().sort({ createdAt: -1 });
    res.status(200).json(cases);
  } catch (error) {
    res.status(500).json(formatError('Internal server error'));
  }
});

// GET /api/cases/:id - Get single case
router.get('/cases/:id', async (req, res) => {
  try {
    const caseItem = await Case.findById(req.params.id);
    if (!caseItem) {
      return res.status(404).json(formatError('Case not found'));
    }
    res.status(200).json(caseItem);
  } catch (error) {
    res.status(500).json(formatError('Internal server error'));
  }
});

// PUT /api/cases/:id - Update case
router.put('/cases/:id', async (req, res) => {
  try {
    const { caseTitle, nextHearingDate } = req.body;

    // Validation
    if (caseTitle !== undefined && caseTitle.trim().length < 3) {
      return res.status(400).json(formatError('Case title must be at least 3 characters'));
    }

    if (nextHearingDate && isNaN(new Date(nextHearingDate).getTime())) {
      return res.status(400).json(formatError('Invalid hearing date'));
    }
    
    const updatedCase = await Case.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedCase) {
      return res.status(404).json(formatError('Case not found'));
    }
    res.status(200).json(updatedCase);
  } catch (error: any) {
    if (error.name === 'ValidationError') {
      return res.status(400).json(formatError(error.message));
    }
    res.status(500).json(formatError('Internal server error'));
  }
});

// DELETE /api/cases/:id - Delete case with cascade delete for tasks
router.delete('/cases/:id', async (req, res) => {
  try {
    const caseId = req.params.id;
    
    // First find the case to ensure it exists
    const caseToDelete = await Case.findById(caseId);
    if (!caseToDelete) {
      return res.status(404).json(formatError('Case not found'));
    }

    // Cascade delete: Delete all tasks associated with this case
    await Task.deleteMany({ caseId });
    
    // Then delete the case
    await Case.findByIdAndDelete(caseId);
    
    res.status(200).json({ message: 'Case and associated tasks deleted successfully' });
  } catch (error) {
    res.status(500).json(formatError('Internal server error'));
  }
});

// GET /api/dashboard/summary - Get dashboard metrics
router.get('/dashboard/summary', async (req, res) => {
  try {
    // Total active cases (all cases are active for now)
    const totalCases = await Case.countDocuments();
    
    // Hearings scheduled in next 7 days
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const next7Days = new Date();
    next7Days.setDate(today.getDate() + 7);
    next7Days.setHours(23, 59, 59, 999);
    
    const hearingsNext7Days = await Case.countDocuments({
      nextHearingDate: {
        $gte: today,
        $lte: next7Days
      }
    });
    
    // Optimized task counts using MongoDB countDocuments
    const [pendingTasks, completedTasks] = await Promise.all([
      Task.countDocuments({ status: 'Pending' }),
      Task.countDocuments({ status: 'Completed' })
    ]);
    
    res.status(200).json({
      totalCases,
      hearingsNext7Days,
      pendingTasks,
      completedTasks
    });
  } catch (error) {
    res.status(500).json(formatError('Internal server error'));
  }
});

export default router;