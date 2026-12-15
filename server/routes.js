import { Router } from 'express';
import Session from './models/session.js';

const router = Router();

function getSessionId(req, res) {
  let sid = req.cookies.sid;
  if (!sid) {
    sid = crypto.randomUUID();
    res.cookie('sid', sid, { httpOnly: true, sameSite: 'lax', maxAge: 365 * 24 * 60 * 60 * 1000 });
  }
  return sid;
}

router.get('/ingredients', async (req, res) => {
  const sid = getSessionId(req, res);
  const doc = await Session.findOne({ sid });
  res.json({ ingredients: doc?.ingredients ?? [] });
});

router.post('/ingredients', async (req, res) => {
  const sid = getSessionId(req, res);
  const ingredient = String(req.body.ingredient ?? '').trim();
  if (!ingredient) {
    return res.status(400).json({ error: 'ingredient required' });
  }
  const doc = await Session.findOneAndUpdate(
    { sid },
    { $addToSet: { ingredients: ingredient } },
    { upsert: true, new: true }
  );
  res.json({ ingredients: doc.ingredients });
});

router.delete('/ingredients', async (req, res) => {
  const sid = getSessionId(req, res);
  const ingredient = req.body.ingredient;

  if (typeof ingredient !== 'string' || !ingredient.trim()) {
    return res.status(400).json({ error: 'ingredient required' });
  }

  const doc = await Session.findOneAndUpdate(
    { sid },
    { $pull: { ingredients: ingredient } },
    { new: true }
  );

  res.json({ ingredients: doc?.ingredients ?? [] });
});

router.delete('/ingredients/clear', async (req, res) => {
  const sid = getSessionId(req, res);

  await Session.updateOne({ sid }, { $set: { ingredients: [] } });

  res.json({ ingredients: [] });
});

router.get('/recipes', async (req, res) => {
  const sid = getSessionId(req, res);
  const doc = await Session.findOne({ sid });
  res.json({ recipes: doc?.recipes ?? [] });
});

router.post('/recipes', async (req, res) => {
  const sid = getSessionId(req, res);
  const recipe = req.body.recipe;
  if (!recipe || !recipe.idMeal) {
    return res.status(400).json({ error: 'recipe with idMeal required' });
  }
  const existing = await Session.findOne({ sid });
  if (!existing?.recipes?.some((r) => r.idMeal === recipe.idMeal)) {
    await Session.updateOne({ sid }, { $push: { recipes: recipe } }, { upsert: true });
  }
  const updated = await Session.findOne({ sid });
  res.json({ recipes: updated.recipes });
});

router.delete('/recipes', async (req, res) => {
  const sid = getSessionId(req, res);
  const idMeal = req.body.idMeal;

  if (typeof idMeal !== 'string' || !idMeal.trim()) {
    return res.status(400).json({ error: 'idMeal required' });
  }

  const doc = await Session.findOneAndUpdate(
    { sid },
    { $pull: { recipes: { idMeal } } },
    { new: true }
  );

  res.json({ recipes: doc?.recipes ?? [] });
});

export default router;
