import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const { Schema, model } = mongoose;

const userSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        clerkId: {
            type: String,
            unique: true,
            sparse: true
        },
        password: {
            type: String,
            required: false,
        },
        bio: {
            type: String,
            default: 'No bio available.'
        },
        profileImage: {
            type: String,
            default: ''
        },
        location: {
            type: String,
            default: ''
        },
        occupation: {
            type: String,
            default: ''
        },
        githubUrl: {
            type: String,
            default: ''
        },
        twitterUrl: {
            type: String,
            default: ''
        },
        linkedinUrl: {
            type: String,
            default: ''
        },
        bookmarks: [
            {
                type: Schema.Types.ObjectId,
                ref: 'Blog'
            }
        ]
    },
    {
        timestamps: true,
    }
);

// Pre-save middleware to hash password
userSchema.pre('save', async function () {
    if (!this.isModified('password')) return;
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Method to compare password
userSchema.methods.comparePassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

const User = model('User', userSchema);
export default User;
