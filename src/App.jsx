import { useState, useEffect } from "react";
import MyRecipes from "./myRecipes.jsx";
import "./myRecipes.css";
import heroImg from "./assets/hero.png";
import reactLogo from "./assets/react.svg";
import viteLogo from "./assets/vite.svg";
import "./App.css";

function App() {
  const [ingredients, setIngredients] = useState([]);
  const [newIngredient, setNewIngredient] = useState("");
  const [recipes, setRecipes] = useState([]);
  const [page, setPage] = useState("home");

  useEffect(() => {
    fetch("/api/ingredients")
      .then((res) => res.json())
      .then((data) => setIngredients(data.ingredients));
    fetch("/api/recipes")
      .then((res) => res.json())
      .then((data) => setRecipes(data.recipes));
  }, []);

  async function addIngredient(ingredient) {
    const res = await fetch("/api/ingredients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ingredient }),
    });
    const data = await res.json();
    setIngredients(data.ingredients);
  }

  async function removeIngredient(ingredient) {
    const res = await fetch("/api/ingredients", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ingredient }),
    });
    const data = await res.json();
    setIngredients(data.ingredients);
  }

  async function clearIngredients() {
    const res = await fetch("/api/ingredients/clear", {
      method: "DELETE",
    });
    const data = await res.json();
    setIngredients(data.ingredients);
  }

  async function saveRecipe(recipe) {
    const res = await fetch("/api/recipes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipe }),
    });
    const data = await res.json();
    setRecipes(data.recipes);
  }

  if (page === "recipes") {
    return (
      <section id="center">
        <button type="button" onClick={() => setPage("home")}>
          Back to Home
        </button>

        <MyRecipes recipes={recipes} onSave={saveRecipe} />

        {recipes.length === 0 && <p>No saved recipes yet!</p>}
      </section>
    );
  }
  return (
    <>
      <section id="center">
        <button
          type="button"
          className="my-recipes-btn"
          onClick={() => setPage("recipes")}
        >
          My Recipes ♡
        </button>
        <div>
          <h1>Recipe Roulette</h1>
          <p>Add your ingredients and roll the dice</p>
          <div className="fridge">
            <div className="fridge-header">
              <h2>My Fridge</h2>
              <button
                type="button"
                className="clear-btn"
                onClick={clearIngredients}
              >
                Clear All
              </button>
            </div>
            <p>What's in your kitchen?</p>
            <ul>
              {ingredients.map((ing, i) => (
                <li key={i}>
                  {ing}
                  <button
                    type="button"
                    className="remove-btn"
                    onClick={() => removeIngredient(ing)}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
            <div className="ingredient-input">
              <input
                type="text"
                value={newIngredient}
                onChange={(e) => setNewIngredient(e.target.value)}
                placeholder="Add ingredients"
              />
              <button
                type="button"
                onClick={() => {
                  if (newIngredient.trim()) {
                    addIngredient(newIngredient.trim());
                    setNewIngredient("");
                  }
                }}
              >
                Add
              </button>
            </div>
          </div>
        </div>
        <div className="recipe-actions">
          <button type="button" className="generate-btn">
            Generate Recipes
          </button>

          <button type="button" className="dice-btn" aria-label="Random recipe">
            ⚄
          </button>
        </div>
      </section>
    </>
  );
}

export default App;
