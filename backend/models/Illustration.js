import mongoose from 'mongoose';

const illustrationSchema = new mongoose.Schema({
  storyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Story',
    required: true,
  },
  sceneNumber: {
    type: Number,
    required: true,
  },
  prompt: {
    type: String,
    required: [true, 'Please provide an image prompt'],
  },
  imageUrl: {
    type: String,
    required: true,
  },
  s3Key: {
    type: String,
    required: true,
  },
  style: {
    type: String,
    default: 'realistic',
  },
  status: {
    type: String,
    enum: ['pending', 'generated', 'failed'],
    default: 'pending',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model('Illustration', illustrationSchema);
