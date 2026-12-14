import './myRecipes.css'
import { useState } from 'react'

function RecipeCard({recipe}) {
    const [saved, setSaved] = useState(false)
    return (
        <div className="card">
            <img src={recipe.strMealThumb} alt={recipe.strMeal} />
            <h3>{recipe.strMeal}</h3>
            <div className="save-recipe">
   <span>Save Recipe</span>
    <button
        type="button"
        className="heart"
        aria-label={saved ? "Remove saved recipe" : "Save recipe"}
        aria-pressed={saved}
        onClick={() => setSaved(!saved)}
    >
        <svg width="24" height="24" viewBox="0 0 24 24">
    <path
        d="M12 21L3.5 12.5C-3 6 6 0 12 7C18 0 27 6 20.5 12.5Z"
        fill={saved ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.5"
    />
</svg>
    </button>
</div>
        </div>    
    )
}

function MyRecipes({ recipes = [] }) {
    return (
        <div> 
            <h2>My Recipes</h2>
            <div className="recipe-container">
                {recipes.map(recipe => (
                    <RecipeCard key={recipe.idMeal} recipe={recipe} />
                ))}
            </div>
        </div>
    )
}

export { RecipeCard }
export default MyRecipes

