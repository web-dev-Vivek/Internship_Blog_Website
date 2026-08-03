import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const blog = new Schema(
    {
        title: String,
        description: String,
        content: String,
        owner: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: false
        },
        category: {
            type: String,
            default: 'General',
            enum: ['Tech', 'Travel', 'Life', 'Coding', 'General']
        },
        likes: [{
            type: Schema.Types.ObjectId,
            ref: 'User'
        }]
    },
    {
        timestamps: true,
    }
);

const Blog = model('Blog', blog);
export default Blog;

