import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';
import apiRoutes from './routes.js';

const PORT = process.env.PORT || 3001;
const MONGO_URI = process.env.MONGO_CONNECTION_STRING || 'mongodb://127.0.0.1:27017/recipeRoulette';

await mongoose.connect(MONGO_URI);
console.log('Connected to MongoDB');

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use('/api', apiRoutes);

// Serve the built frontend and fall back to index.html for client-side routing
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(__dirname, '..', 'dist');
app.use(express.static(dist));
app.get(/^(?!\/api).*/, (req, res) => res.sendFile(path.join(dist, 'index.html')));

app.listen(PORT, () => {
  console.log(`API server listening on http://localhost:${PORT}`);
});
