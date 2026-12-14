import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import { MongoClient } from 'mongodb';

const PORT = process.env.PORT || 3001;
const MONGO_URI = process.env.MONGO_CONNECTION_STRING || 'mongodb://127.0.0.1:27017';
const DB_NAME = 'recipeRoulette';
const COLLECTION = 'sessions';

const client = new MongoClient(MONGO_URI);
await client.connect();
const sessions = client.db(DB_NAME).collection(COLLECTION);

const app = express();
app.use(express.json());
app.use(cookieParser());

function getSessionId(req, res) {
  let sid = req.cookies.sid;
  if (!sid) {
    sid = crypto.randomUUID();
    res.cookie('sid', sid, { httpOnly: true, sameSite: 'lax', maxAge: 365 * 24 * 60 * 60 * 1000 });
  }
  return sid;
}

app.get('/api/ingredients', async (req, res) => {
  const sid = getSessionId(req, res);
  const doc = await sessions.findOne({ sid });
  res.json({ ingredients: doc?.ingredients ?? [] });
});

app.post('/api/ingredients', async (req, res) => {
  const sid = getSessionId(req, res);
  const ingredient = String(req.body.ingredient ?? '').trim();
  if (!ingredient) {
    return res.status(400).json({ error: 'ingredient required' });
  }
  await sessions.updateOne(
    { sid },
    { $addToSet: { ingredients: ingredient } },
    { upsert: true }
  );
  const doc = await sessions.findOne({ sid });
  res.json({ ingredients: doc.ingredients });
});

app.delete('/api/ingredients', async (req, res) => {
  const sid = getSessionId(req, res);
  const ingredient = req.body.ingredient;

  if (typeof ingredient !== 'string' || !ingredient.trim()) {
    return res.status(400).json({ error: 'ingredient required' });
  }

  await sessions.updateOne(
    { sid },
    { $pull: { ingredients: ingredient } }
  );

  const doc = await sessions.findOne({ sid });
  res.json({ ingredients: doc?.ingredients ?? [] });
});

app.delete('/api/ingredients/clear', async (req, res) => {
  const sid = getSessionId(req, res);

  await sessions.updateOne(
    { sid },
    { $set: { ingredients: [] } }
  );

  res.json({ ingredients: [] });
});

app.get('/api/recipes', async (req, res) => {
  const sid = getSessionId(req, res);
  const doc = await sessions.findOne({ sid });
  res.json({ recipes: doc?.recipes ?? [] });
});

app.post('/api/recipes', async (req, res) => {
  const sid = getSessionId(req, res);
  const recipe = req.body.recipe;
  if (!recipe || !recipe.idMeal) {
    return res.status(400).json({ error: 'recipe with idMeal required' });
  }
  const doc = await sessions.findOne({ sid });
  if (!doc?.recipes?.some((r) => r.idMeal === recipe.idMeal)) {
    await sessions.updateOne({ sid }, { $push: { recipes: recipe } }, { upsert: true });
  }
  const updated = await sessions.findOne({ sid });
  res.json({ recipes: updated.recipes });
});

app.listen(PORT, () => {
  console.log(`API server listening on http://localhost:${PORT}`);
});
