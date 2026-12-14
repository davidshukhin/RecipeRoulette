import { useState, useEffect } from "react";
import heroImg from "./assets/hero.png";
import reactLogo from "./assets/react.svg";
import viteLogo from "./assets/vite.svg";
import "./App.css";

function App() {
  const [ingredients, setIngredients] = useState([]);
  const [newIngredient, setNewIngredient] = useState("");
  const [recipes, setRecipes] = useState([]);

  useEffect(() => {
    fetch("/api/ingredients")
      .then((res) => res.json())
      .then((data) => setIngredients(data.ingredients));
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
  return (
    <>
      <section id="center">
        <div>
          <h1>Recipe Roulette</h1>
          <p>Add your ingredients and roll the dice</p>
          <div>
            <ul>
              {ingredients.map((ing, i) => (
                <li key={i}>{ing}</li>
              ))}
            </ul>
          </div>
          <div>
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

        <button
          type="button"
          className="counter"
          // add api call to recipes here
          onClick={() => {}}
        >
          add dice here
        </button>
      </section>
    </>
  );
}

export default App;
