import { clerkClient, getAuth } from '@clerk/express';
import User from '../modules/user.modules.js';

export const protect = async (req, res, next) => {
    try {
        const auth = getAuth(req);

        const { userId } = auth || {};

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized, no user session found'
            });
        }

        // Find user by clerkId in database
        let user = await User.findOne({ clerkId: userId });

        if (!user) {
            // Fetch user info from Clerk to sync with local DB
            const clerkUser = await clerkClient.users.getUser(userId);

            const email = clerkUser.emailAddresses[0]?.emailAddress;
            const name = clerkUser.firstName
                ? `${clerkUser.firstName} ${clerkUser.lastName || ''}`.trim()
                : clerkUser.username || (email ? email.split('@')[0] : 'Clerk User');
            const profileImage = clerkUser.imageUrl || '';

            if (!email) {
                return res.status(400).json({
                    success: false,
                    message: 'Authentication failed: Clerk user does not have an email address'
                });
            }

            // Check if user already exists with this email (e.g. created locally before clerk integration)
            user = await User.findOne({ email });

            if (user) {
                // Link the existing local user to the clerk account
                user.clerkId = userId;
                if (profileImage && !user.profileImage) {
                    user.profileImage = profileImage;
                }
                await user.save();
            } else {
                // Create new local user mapped to clerkId
                user = await User.create({
                    clerkId: userId,
                    name,
                    email,
                    profileImage,
                    // Store a random string as password placeholder
                    password: Math.random().toString(36).slice(-8)
                });
            }
        }

        req.user = user;
        next();
    } catch (error) {
        console.error("Auth middleware error:", error);
        return res.status(401).json({
            success: false,
            message: 'Not authorized, authentication token failed or expired',
            error: error.message
        });
    }
};
