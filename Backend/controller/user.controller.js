import User from '../modules/user.modules.js';
import Blog from '../modules/blog.modules.js';
import jwt from 'jsonwebtoken';

// Helper to generate JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret', {
        expiresIn: '30d',
    });
};

export const Signup = async (req, res) => {
    try {
        const { name, email, password } = req.body || {};

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({
                success: false,
                message: "User already exists with this email"
            });
        }

        const user = await User.create({
            name,
            email,
            password
        });

        const token = generateToken(user._id);

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const Login = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isPasswordCorrect = await user.comparePassword(password);
        if (!isPasswordCorrect) {
            return res.status(400).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = generateToken(user._id);

        return res.status(200).json({
            success: true,
            message: "Logged in successfully",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const GetMe = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        return res.status(200).json({
            success: true,
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                bio: req.user.bio || 'No bio available.',
                profileImage: req.user.profileImage || '',
                location: req.user.location || '',
                occupation: req.user.occupation || '',
                githubUrl: req.user.githubUrl || '',
                twitterUrl: req.user.twitterUrl || '',
                linkedinUrl: req.user.linkedinUrl || '',
                bookmarks: req.user.bookmarks || []
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get a user profile by ID along with their written blogs and bookmarks
export const GetUserProfile = async (req, res) => {
    try {
        const { userId } = req.params;
        const user = await User.findById(userId).select('-password');
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        const blogs = await Blog.find({ owner: userId }).populate('owner', 'name email').sort({ createdAt: -1 });
        
        let bookmarkedBlogs = [];
        if (user.bookmarks && user.bookmarks.length > 0) {
            bookmarkedBlogs = await Blog.find({ _id: { $in: user.bookmarks } })
                .populate('owner', 'name email')
                .sort({ createdAt: -1 });
        }

        return res.status(200).json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                bio: user.bio || 'No bio available.',
                profileImage: user.profileImage || '',
                location: user.location || '',
                occupation: user.occupation || '',
                githubUrl: user.githubUrl || '',
                twitterUrl: user.twitterUrl || '',
                linkedinUrl: user.linkedinUrl || '',
                bookmarks: user.bookmarks || []
            },
            blogs,
            bookmarkedBlogs
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update own profile
export const UpdateProfile = async (req, res) => {
    try {
        const { bio, location, occupation, githubUrl, twitterUrl, linkedinUrl } = req.body;
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        if (bio !== undefined) user.bio = bio;
        if (location !== undefined) user.location = location;
        if (occupation !== undefined) user.occupation = occupation;
        if (githubUrl !== undefined) user.githubUrl = githubUrl;
        if (twitterUrl !== undefined) user.twitterUrl = twitterUrl;
        if (linkedinUrl !== undefined) user.linkedinUrl = linkedinUrl;
        
        await user.save();
        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                bio: user.bio,
                profileImage: user.profileImage || '',
                location: user.location || '',
                occupation: user.occupation || '',
                githubUrl: user.githubUrl || '',
                twitterUrl: user.twitterUrl || '',
                linkedinUrl: user.linkedinUrl || '',
                bookmarks: user.bookmarks || []
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Toggle Bookmark
export const ToggleBookmark = async (req, res) => {
    try {
        const { blogId } = req.params;
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        
        const blogExists = await Blog.findById(blogId);
        if (!blogExists) {
            return res.status(404).json({
                success: false,
                message: "Blog not found"
            });
        }
        
        const isBookmarked = user.bookmarks.includes(blogId);
        if (isBookmarked) {
            user.bookmarks.pull(blogId);
        } else {
            user.bookmarks.addToSet(blogId);
        }
        
        await user.save();
        return res.status(200).json({
            success: true,
            message: isBookmarked ? "Removed from bookmarks" : "Saved to bookmarks",
            bookmarks: user.bookmarks
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
