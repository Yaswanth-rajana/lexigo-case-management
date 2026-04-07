import mongoose from 'mongoose';

const caseSchema = new mongoose.Schema({
  caseTitle: {
    type: String,
    required: [true, 'Case title is required'],
    minlength: [3, 'Case title must be at least 3 characters'],
  },
  clientName: {
    type: String,
    required: [true, 'Client name is required'],
  },
  courtName: {
    type: String,
    required: [true, 'Court name is required'],
  },
  caseType: {
    type: String,
    required: [true, 'Case type is required'],
  },
  nextHearingDate: {
    type: Date,
    required: [true, 'Next hearing date is required'],
  },
  stage: {
    type: String,
    required: [true, 'Stage is required'],
    enum: ['Filing', 'Evidence', 'Arguments', 'Order Reserved'],
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot exceed 500 characters'],
  },
}, {
  timestamps: true,
});

export default mongoose.model('Case', caseSchema);