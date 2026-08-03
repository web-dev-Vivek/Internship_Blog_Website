import express from 'express';
import { Signup, Login, GetMe } from '../controller/user.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/signup', Signup);
router.post('/login', Login);
router.get('/me', protect, GetMe);

export default router;
