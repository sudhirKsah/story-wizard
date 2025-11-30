import mongoose from 'mongoose';

const storySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: [true, 'Please provide a story title'],
    trim: true,
  },
  description: {
    type: String,
    default: '',
  },
  prompt: {
    type: String,
    required: [true, 'Please provide a prompt'],
  },
  content: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft',
  },
  illustrations: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Illustration',
    },
  ],
  scenes: [
    {
      sceneNumber: Number,
      text: String,
      imageUrl: String,
      imagePrompt: String,
    },
  ],
  genre: {
    type: String,
    default: 'general',
  },
  ageGroup: {
    type: String,
    enum: ['all-ages', 'teen', 'adult'],
    default: 'all-ages',
  },
  tags: [String],
  views: {
    type: Number,
    default: 0,
  },
  isPublished: {
    type: Boolean,
    default: false,
  },
  shareLink: {
    type: String,
    unique: true,
    sparse: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model('Story', storySchema);
