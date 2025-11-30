import express from 'express';
import {
  createStory,
  generateStoryText,
  generateIllustration,
  editIllustration,
  regenerateScene, // ← New endpoint
  getStories,
  getStoryById,
  updateStory,
  publishStory,
  deleteStory,
  getPublicStory,
} from '../controllers/storyController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Protected routes
router.post('/', protect, createStory);
router.get('/', protect, getStories);
router.get('/:id', protect, getStoryById);
router.put('/:id', protect, updateStory);
router.post('/:id/publish', protect, publishStory);
router.delete('/:id', protect, deleteStory);

// AI Generation
router.post('/:storyId/generate-text', protect, generateStoryText);
router.post('/:storyId/illustrations/:sceneNumber', protect, generateIllustration);
router.post('/:storyId/illustrations/:sceneNumber/edit', protect, editIllustration);

// New: Regenerate individual scene (text and/or image)
router.post('/:storyId/scenes/:sceneNumber/regenerate', protect, regenerateScene);

// Public route
router.get('/public/:shareLink', getPublicStory);

export default router;