function RecipeCard({ recipe, onSave, onView, saved, busy }) {
    return (
        <div className="card">
            <img src={recipe.strMealThumb} alt={recipe.strMeal} />
            <h3>{recipe.strMeal}</h3>
            {onView && (
                <button type="button" disabled={busy} onClick={() => onView(recipe)}>View Recipe</button>
            )}
            {onSave && (
                <button type="button" disabled={busy || saved} onClick={() => onSave(recipe)}>
                    {saved ? "Saved" : "Save Recipe"}
                </button>
            )}
        </div>
    )
}

function MyRecipes({ recipes = [], title = "My Recipes", onSave, onView, savedRecipes = [], busy }) {
    return (
        <div>
            <h2>{title}</h2>
            <div className="recipe-container">
                {recipes.map(recipe => (
                    <RecipeCard
                        key={recipe.idMeal}
                        recipe={recipe}
                        onSave={onSave}
                        onView={onView}
                        saved={savedRecipes.some((meal) => meal.idMeal === recipe.idMeal)}
                        busy={busy}
                    />
                ))}
            </div>
        </div>
    )
}

export { RecipeCard }
export default MyRecipes

