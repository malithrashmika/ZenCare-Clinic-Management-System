import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';

dotenv.config();
const app = express();

//Middleware
app.use(cors());
app.use(express.json());

//Connect to Database
connectDB();

//Routes
app.get('/', (req, res) => {
  res.send('API is running...');
});

//import routes
import userRoutes from './routes/userRoutes.js';
app.use('/api/users', userRoutes);
import patientRoutes from './routes/patientRoutes.js';
app.use('/api/patients', patientRoutes);


const PORT=process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));