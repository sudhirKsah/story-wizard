import express from 'express';
import { exportStoryPDF, getExports, deleteExport } from '../controllers/exportController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/:storyId/pdf', protect, exportStoryPDF);
router.get('/', protect, getExports);
router.delete('/:exportId', protect, deleteExport);

export default router;
