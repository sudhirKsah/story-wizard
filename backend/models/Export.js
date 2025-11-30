import mongoose from 'mongoose';

const exportSchema = new mongoose.Schema({
  storyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Story',
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  format: {
    type: String,
    enum: ['pdf', 'epub', 'txt'],
    default: 'pdf',
  },
  fileUrl: {
    type: String,
    required: true,
  },
  s3Key: {
    type: String,
    required: true,
  },
  fileSize: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: ['processing', 'completed', 'failed'],
    default: 'processing',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model('Export', exportSchema);
