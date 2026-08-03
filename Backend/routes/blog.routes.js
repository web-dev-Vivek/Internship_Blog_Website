import express from 'express';
import { CreateBlog, Getblogs, UpdateBlog, DeleteBlog, ToggleLikeBlog } from '../controller/blog.controller.js'
import { protect } from '../middleware/auth.middleware.js'

const route = express.Router();

// Likes
route.put('/:blogId/like', protect, ToggleLikeBlog);

// Public route to retrieve all blogs
route.get('/getblogs', Getblogs)

// Protected routes requiring user authentication
route.post('/', protect, CreateBlog)
route.put('/:id', protect, UpdateBlog)
route.delete('/:id', protect, DeleteBlog)



export default route;