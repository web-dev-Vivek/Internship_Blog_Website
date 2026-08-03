import Blog from "../modules/blog.modules.js"

// Create blog post with associated owner
export const CreateBlog = async (req, res) => {
    try {
        const { title, description, content, category } = req.body;

        if (!title || !description || !content) {
            return res.status(400).json({
                success: false,
                message: "Title, description, and content are required"
            });
        }

        const blog = await Blog.create({
            title,
            description,
            content,
            category: category || 'General',
            owner: req.user._id // Attached by protect middleware
        });

        return res.status(201).json({
            success: true,
            message: "Blog created successfully",
            blog
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

export const ToggleLikeBlog = async (req, res) => {
    try {
        const blogId = req.params.blogId;
        const UserId = req.user._id;
        const blog = await Blog.findById(blogId);
        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found"
            });
        }
        if (!blog.likes) {
            blog.likes = [];
        }
        const alreadyliked = blog.likes.some(id => id.toString() === UserId.toString());

        if (alreadyliked) {
            blog.likes.pull(UserId);
        } else {
            blog.likes.addToSet(UserId);
        }
        await blog.save();
        return res.status(200).json({
            success: true,
            message: alreadyliked ? "Blog unliked successfully" : "Blog liked successfully",
            blog
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// Get all blogs and populate owner details
export const Getblogs = async (req, res) => {
    try {
        const blog = await Blog.find().sort({ createdAt: -1 }).populate('owner', 'name email');
        return res.status(200).json({
            success: true,
            message: "Blogs fetched successfully",
            blog
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// Update blog post (Only owner can update)
export const UpdateBlog = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, content, category } = req.body;

        const blog = await Blog.findById(id);
        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found"
            });
        }

        // Check if authenticated user is the blog owner
        if (!blog.owner || blog.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this blog"
            });
        }

        blog.title = title || blog.title;
        blog.description = description || blog.description;
        blog.content = content || blog.content;
        blog.category = category || blog.category;

        const updatedBlog = await blog.save();

        return res.status(200).json({
            success: true,
            message: "Blog updated successfully",
            blog: updatedBlog
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// Delete blog post (Only owner can delete)
export const DeleteBlog = async (req, res) => {
    try {
        const { id } = req.params;

        const blog = await Blog.findById(id);
        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found"
            });
        }

        // Check if authenticated user is the blog owner
        if (!blog.owner || blog.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this blog"
            });
        }

        await Blog.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "Blog deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}