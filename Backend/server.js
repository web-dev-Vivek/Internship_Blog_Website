import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { clerkMiddleware } from '@clerk/express';
import route from './routes/blog.routes.js';
import userRoute from './routes/user.routes.js';
import connectDB from './config/db.js';
const app = express();
app.use(cors());
app.use(express.json());
app.use(clerkMiddleware());

app.use('/api/users', userRoute);
app.use('/', route);

const PORT = process.env.PORT || 5000
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}).catch((error) => {
    console.log(error.message);
})

