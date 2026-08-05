import express from 'express';
import { Signup, Login, GetMe, GetUserProfile, UpdateProfile, ToggleBookmark } from '../controller/user.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/signup', Signup);
router.post('/login', Login);
router.get('/me', protect, GetMe);
router.get('/profile/:userId', GetUserProfile);
router.put('/profile', protect, UpdateProfile);
router.post('/bookmark/:blogId', protect, ToggleBookmark);

export default router;
