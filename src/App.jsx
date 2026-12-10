import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'

function App() {
  const [ingredients, setIngredients] = useState([])
  const [recipes, setRecipes] = useState([])

  return (
    <>
      <section id="center">
        <div className="hero">
          <img src={heroImg} className="base" width="170" height="179" alt="" />
          <img src={reactLogo} className="framework" alt="React logo" />
          <img src={viteLogo} className="vite" alt="Vite logo" />
        </div>
        <div>
          <h1>Recipe Roulette</h1>
          <p>
            Add your ingredients and roll the dice
          </p>
        </div>
        <button
          type="button"
          className="counter"
          onClick={() => {}}
        >
          add dice here
        </button>
      </section>

    </>
  )
}

export default App
