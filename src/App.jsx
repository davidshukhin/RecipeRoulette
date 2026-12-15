import { useState, useEffect } from "react";
import MyRecipes from "./myRecipes.jsx";
import "./myRecipes.css";
import "./App.css";

const mealUrl = "https://www.themealdb.com/api/json/v1/1/";

function App() {
  const [ingredients, setIngredients] = useState([]);
  const [newIngredient, setNewIngredient] = useState("");
  const [recipes, setRecipes] = useState([]);
  const [page, setPage] = useState("home");
  const [matches, setMatches] = useState([]);
  const [recipe, setRecipe] = useState(null);
  const [recipeMessage, setRecipeMessage] = useState("");
  const [recipeBusy, setRecipeBusy] = useState(false);

  useEffect(() => {
    fetch("/api/ingredients")
      .then((res) => res.json())
      .then((data) => {
        setIngredients(data.ingredients);
        return fetch("/api/recipes");
      })
      .then((res) => res.json())
      .then((data) => setRecipes(data.recipes))
      .catch(() => setRecipeMessage("Could not load your fridge or saved recipes."));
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
    setRecipeBusy(true);
    setRecipeMessage("");

    try {
      const response = await fetch("/api/recipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipe }),
      });
      if (!response.ok) {
        throw new Error("Save failed.");
      }
      const data = await response.json();
      setRecipes(data.recipes);
    } catch {
      setRecipeMessage("Could not save that recipe. Try again.");
    } finally {
      setRecipeBusy(false);
    }
  }

  async function deleteRecipe(idMeal) {
    setRecipeBusy(true);
    setRecipeMessage("");

    try {
      const response = await fetch("/api/recipes", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idMeal }),
      });
      if (!response.ok) {
        throw new Error("Delete failed.");
      }
      const data = await response.json();
      setRecipes(data.recipes);
    } catch {
      setRecipeMessage("Could not remove that recipe. Try again.");
    } finally {
      setRecipeBusy(false);
    }
  }

  async function generateRecipes() {
    setMatches([]);
    if (ingredients.length === 0) {
      setRecipeMessage("Add an ingredient first, or roll the dice.");
      return;
    }

    setRecipeBusy(true);
    setRecipeMessage("");

    try {
      const meals = {};
      const names = new Set(ingredients.map((ingredient) => ingredient.toLowerCase().replace(/\s+/g, "_")));
      for (const name of names) {
        const response = await fetch(mealUrl + "filter.php?i=" + encodeURIComponent(name));
        if (!response.ok) {
          throw new Error("Recipe search failed.");
        }
        const data = await response.json();
        for (const meal of data.meals || []) {
          if (!meals[meal.idMeal]) {
            meals[meal.idMeal] = { meal: meal, count: 0 };
          }
          meals[meal.idMeal].count++;
        }
      }

      const found = Object.values(meals).sort((first, second) => second.count - first.count);
      setMatches(found.slice(0, 12).map((item) => item.meal));
      if (found.length === 0) {
        setRecipeMessage("No recipes matched those ingredients.");
      }
    } catch {
      setRecipeMessage("Could not load recipes. Try again.");
    } finally {
      setRecipeBusy(false);
    }
  }

  async function rollDice() {
    setRecipeBusy(true);
    setRecipeMessage("");

    try {
      const response = await fetch(mealUrl + "random.php");
      if (!response.ok) {
        throw new Error("Random recipe failed.");
      }
      const data = await response.json();
      if (data.meals && data.meals.length > 0) {
        setRecipe(data.meals[0]);
      } else {
        setRecipeMessage("No recipe came back. Try again.");
      }
    } catch {
      setRecipeMessage("Could not load a random recipe. Try again.");
    } finally {
      setRecipeBusy(false);
    }
  }

  async function viewRecipe(meal) {
    setRecipeBusy(true);
    setRecipeMessage("");

    try {
      if (meal.strInstructions) {
        setRecipe(meal);
      } else {
        const response = await fetch(mealUrl + "lookup.php?i=" + encodeURIComponent(meal.idMeal));
        if (!response.ok) {
          throw new Error("Recipe lookup failed.");
        }
        const data = await response.json();
        if (data.meals && data.meals.length > 0) {
          setRecipe(data.meals[0]);
        } else {
          setRecipeMessage("That recipe could not be found.");
        }
      }
    } catch {
      setRecipeMessage("Could not open that recipe. Try again.");
    } finally {
      setRecipeBusy(false);
    }
  }

  if (recipe) {
    const recipeIngredients = [];
    for (let number = 1; number <= 20; number++) {
      const ingredient = recipe["strIngredient" + number];
      const measure = recipe["strMeasure" + number];
      if (ingredient && ingredient.trim()) {
        recipeIngredients.push((measure || "").trim() + " " + ingredient.trim());
      }
    }
    const saved = recipes.some((meal) => meal.idMeal === recipe.idMeal);

    return (
      <section id="center">
        <button type="button" onClick={() => { setRecipe(null); setRecipeMessage(""); }}>
          Back to {page === "recipes" ? "My Recipes" : "Home"}
        </button>
        <h2>{recipe.strMeal}</h2>
        <img
          className="recipe-image"
          src={recipe.strMealThumb}
          alt={recipe.strMeal}
        />
        <button type="button" disabled={saved || recipeBusy} onClick={() => saveRecipe(recipe)}>
          {saved ? "Saved" : "Save Recipe"}
        </button>
        {recipeMessage && <p role="status">{recipeMessage}</p>}
        <h3>Ingredients</h3>
        <ul>
          {recipeIngredients.map((ingredient, number) => <li key={number}>{ingredient}</li>)}
        </ul>
        <h3>Instructions</h3>
        <p style={{ whiteSpace: "pre-wrap", textAlign: "left" }}>{recipe.strInstructions}</p>
        <p><a href="https://www.themealdb.com/">Recipe from TheMealDB</a></p>
      </section>
    );
  }

  if (page === "recipes") {
    return (
      <section id="center">
        <button type="button" onClick={() => setPage("home")}>
          Back to Home
        </button>

        <MyRecipes recipes={recipes} onView={viewRecipe} onDelete={deleteRecipe} busy={recipeBusy} />

        {recipeMessage && <p role="status">{recipeMessage}</p>}
        {!recipeMessage && recipes.length === 0 && <p>No saved recipes yet!</p>}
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
            <form
              className="ingredient-input"
              onSubmit={(e) => {
                e.preventDefault();
                if (newIngredient.trim()) {
                  addIngredient(newIngredient.trim());
                  setNewIngredient("");
                }
              }}
            >
              <input
                type="text"
                value={newIngredient}
                onChange={(e) => setNewIngredient(e.target.value)}
                placeholder="Add ingredients"
              />
              <button type="submit">Add</button>
            </form>
          </div>
        </div>
        <div className="recipe-actions">
          <button type="button" className="generate-btn" onClick={generateRecipes} disabled={recipeBusy}>
            Generate Recipes
          </button>

          <button type="button" className="dice-btn" aria-label="Random recipe" onClick={rollDice} disabled={recipeBusy}>
            ⚄
          </button>
        </div>
        {recipeMessage && <p role="status">{recipeMessage}</p>}
        {matches.length > 0 && (
          <MyRecipes
            title="Matching Recipes"
            recipes={matches}
            onView={viewRecipe}
            onSave={saveRecipe}
            savedRecipes={recipes}
            busy={recipeBusy}
          />
        )}
      </section>
    </>
  );
}

export default App;
