import cors from 'cors';
import express from 'express';
import healthRouter from './routes/health.js';
import homeworkOneRouter from './routes/homework1/decks.js';
import profileRouter from './routes/homework1/profiles.js';
import swipeRouter from './routes/homework1/swipes.js';
import dossierRouter from './routes/homework2/dossiers.js';
import timeRouter from './routes/time.js';

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());
app.use('/api/health', healthRouter);
app.use('/api/time', timeRouter);
app.use('/api/profiles', profileRouter);
app.use('/api/swipe', swipeRouter);
app.use('/api/hw1/decks', homeworkOneRouter);
app.use('/api/hw2/dossiers', dossierRouter);

app.use((_req, res) => {
  res.status(404).json({ message: 'Không tìm thấy API route.' });
});

export default app;
