function RecipeCard({ recipe, onSave }) {
    return (
        <div className="card">
            <img src={recipe.strMealThumb} alt={recipe.strMeal} />
            <h3>{recipe.strMeal}</h3>
            <button type="button" onClick={() => onSave?.(recipe)}>Save Recipe</button>
        </div>
    )
}

function MyRecipes({ recipes = [], onSave }) {
    return (
        <div>
            <h2>My Recipes</h2>
            <div className="recipe-container">
                {recipes.map(recipe => (
                    <RecipeCard key={recipe.idMeal} recipe={recipe} onSave={onSave} />
                ))}
            </div>
        </div>
    )
}

export { RecipeCard }
export default MyRecipes

