import express from 'express';
import { getAllUsers, blockUser, unblockUser, deleteUser, deleteStory, getDashboardStats } from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/users', getAllUsers);
router.post('/users/:userId/block', blockUser);
router.post('/users/:userId/unblock', unblockUser);
router.delete('/users/:userId', deleteUser);
router.delete('/stories/:storyId', deleteStory);
router.get('/stats', getDashboardStats);

export default router;
