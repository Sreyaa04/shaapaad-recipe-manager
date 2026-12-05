
import { useEffect, useMemo, useState } from 'react'

import {
  BookOpen,
  ChefHat,
  Heart,
  Plus,
  Search,
  SlidersHorizontal,
  Utensils,
  X,
  Trash2
} from 'lucide-react'

import {
  getRecipes,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  getRecipeSuggestions
} from './services/api'

import './App.css'
const mealTypes = [
  'All',
  'Breakfast',
  'Lunch',
  'Dinner',
  'Snacks',
  'Anytime'
]

const foodTypes = [
  'All',
  'Veg',
  'Non-Veg'
]

const categories = [
  'All',
  'Main Course',
  'Side Dish',
  'Dessert',
  'Cakes',
  'Milkshakes',
  'Beverages',
  'Fast Food'
]

const emptyForm = {
  title: '',
  ingredients: '',
  steps: '',
  category: 'Auto Detect',
  meal_type: 'Breakfast',
  food_type: 'Auto Detect',
  status: 'To Try',
  image: ''
}

// Convert ingredient text into a set for comparison.
const getIngredientSet = (ingredients) => {
  return new Set(
    (ingredients || '')
      .toLowerCase()
      .split(/[,\n]/)
      .map((item) => item.trim())
      .filter(Boolean)
  )
}

function App() {
  const [recipes, setRecipes] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [mealType, setMealType] = useState('All')
  const [foodType, setFoodType] = useState('All')
  const [activePage, setActivePage] = useState('Discover')
  const [showForm, setShowForm] = useState(false)
  const [selectedRecipe, setSelectedRecipe] = useState(null)
  const [editingRecipe, setEditingRecipe] = useState(null)

  const [favourites, setFavourites] = useState(() => {
    return JSON.parse(localStorage.getItem('recipe-favourites') || '[]')
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Ingredient suggestion state
  const [availableIngredients, setAvailableIngredients] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [suggestionLoading, setSuggestionLoading] = useState(false)
  const [suggestionError, setSuggestionError] = useState('')
  const [hasSearched, setHasSearched] = useState(false)

  const [form, setForm] = useState(emptyForm)

  const loadRecipes = async () => {
    try {
      setError('')
      const data = await getRecipes()
      setRecipes(data)
    } catch {
      setError('Unable to load recipes. Check whether the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRecipes()
  }, [])

  useEffect(() => {
    localStorage.setItem('recipe-favourites', JSON.stringify(favourites))
  }, [favourites])

  // Search and filter recipes.
  const filteredRecipes = useMemo(() => {
    return recipes.filter((recipe) => {
      const matchesSearch =
        recipe.title.toLowerCase().includes(search.toLowerCase()) ||
        recipe.ingredients.toLowerCase().includes(search.toLowerCase())

      const matchesMealType =
        mealType === 'All' || recipe.meal_type === mealType

      const matchesCategory =
        category === 'All' || recipe.category === category

      const matchesFoodType =
        foodType === 'All' || recipe.food_type === foodType

      const matchesPage =
        activePage === 'Favourites'
          ? favourites.includes(recipe.id)
          : activePage === 'To Try'
            ? recipe.status === 'To Try'
            : true

      return (
        matchesSearch &&
        matchesMealType &&
        matchesCategory &&
        matchesFoodType &&
        matchesPage
      )
    })
  }, [
    recipes,
    search,
    mealType,
    category,
    foodType,
    activePage,
    favourites
  ])

  // Find the three recipes with the most ingredients in common.
  const similarRecipes = useMemo(() => {
    if (!selectedRecipe) return []

    const selectedIngredients = getIngredientSet(
      selectedRecipe.ingredients
    )

    return recipes
      .filter((recipe) => recipe.id !== selectedRecipe.id)
      .map((recipe) => {
        const otherIngredients = getIngredientSet(
          recipe.ingredients
        )

        const commonIngredients = [...selectedIngredients].filter(
          (ingredient) => otherIngredients.has(ingredient)
        )

        return {
          ...recipe,
          commonCount: commonIngredients.length
        }
      })
      .filter((recipe) => recipe.commonCount > 0)
      .sort((a, b) => b.commonCount - a.commonCount)
      .slice(0, 3)
  }, [recipes, selectedRecipe])

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      setSaving(true)
      setError('')

      if (editingRecipe !== null) {
        await updateRecipe(editingRecipe, form)
      } else {
        await createRecipe(form)
      }

      setForm(emptyForm)
      setEditingRecipe(null)
      setShowForm(false)
      setSelectedRecipe(null)

      await loadRecipes()
    } catch (error) {
      const message =
        error.response?.data?.detail ||
        'Could not save the recipe. Please try again.'

      setError(message)
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (recipe) => {
    setError('')

    setForm({
      title: recipe.title,
      ingredients: recipe.ingredients,
      steps: recipe.steps,
      category: recipe.category || 'Auto Detect',
      meal_type: recipe.meal_type || 'Anytime',
      food_type: recipe.food_type || 'Auto Detect',
      status: recipe.status,
      image: recipe.image || ''
    })

    setEditingRecipe(recipe.id)
    setSelectedRecipe(null)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    const confirmed = window.confirm('Delete this recipe?')

    if (!confirmed) return

    try {
      await deleteRecipe(id)

      setFavourites((previous) =>
        previous.filter((item) => item !== id)
      )

      if (selectedRecipe?.id === id) {
        setSelectedRecipe(null)
      }

      await loadRecipes()
    } catch {
      setError('Could not delete the recipe.')
    }
  }

  const toggleFavourite = (id) => {
    setFavourites((previous) => {
      if (previous.includes(id)) {
        return previous.filter((item) => item !== id)
      }

      return [...previous, id]
    })
  }

  const openAddForm = () => {
    setError('')
    setForm(emptyForm)
    setEditingRecipe(null)
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingRecipe(null)
    setForm(emptyForm)
    setError('')
  }

  // Find recipes using available ingredients.
  const handleFindRecipes = async (event) => {
    event.preventDefault()

    const ingredients = availableIngredients
      .split(/[,\n]/)
      .map((item) => item.trim())
      .filter(Boolean)

    if (ingredients.length === 0) {
      setSuggestionError('Enter at least one ingredient.')
      return
    }

    try {
      setSuggestionLoading(true)
      setSuggestionError('')
      setHasSearched(true)

      const data = await getRecipeSuggestions(
        ingredients.join(',')
      )

      setSuggestions(data)
    } catch {
      setSuggestionError(
        'Unable to find recipes. Please check whether the backend is running.'
      )
      setSuggestions([])
    } finally {
      setSuggestionLoading(false)
    }
  }

  const openSuggestedRecipe = (id) => {
    const recipe = recipes.find((item) => item.id === id)

    if (recipe) {
      setSelectedRecipe(recipe)
    }
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <ChefHat size={25} />
          </div>

          <div>
            <h2>Shaapaad</h2>
            <span>YOUR RECIPE JOURNAL</span>
          </div>
        </div>

        <div className="nav-section">
          <p className="nav-label">YOUR KITCHEN</p>

          {[
            { name: 'Discover', icon: <BookOpen size={19} /> },
            { name: 'To Try', icon: <Utensils size={19} /> },
            { name: 'Favourites', icon: <Heart size={19} /> }
          ].map((item) => (
            <button
              key={item.name}
              className={
                activePage === item.name ? 'nav-item active' : 'nav-item'
              }
              onClick={() => setActivePage(item.name)}
            >
              {item.icon}
              <span>{item.name}</span>

              {item.name === 'Favourites' && (
                <span className="nav-count">{favourites.length}</span>
              )}
            </button>
          ))}
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <Utensils size={22} />
            <p>Good food brings people together.</p>
          </div>

          <span className="sidebar-footer">MADE FOR FOOD LOVERS</span>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            Home / {activePage}
          </div>

          <div className="profile">
            <div className="profile-avatar">S</div>
            <span>My Kitchen</span>
          </div>
        </header>

        <section className="welcome-section">
          <div className="welcome-copy">
            <span className="eyebrow">YOUR PERSONAL COOKBOOK</span>

            <h1>Shaapaad: Where Every Craving Finds Its Match.</h1>

            <p>
              Turning "What should I eat?" into "That was amazing!"
            </p>
          </div>

          <div className="welcome-side">
            <div className="welcome-image">
              <img
                src="/images/shaapaad-hero.png"
                alt="Pasta, strawberry milkshake and berry cheesecake"
              />
            </div>

            <button
              className="primary-button"
              onClick={openAddForm}
            >
              <Plus size={18} />
              Add a recipe
            </button>
          </div>
        </section>

        {/* Ingredient-based recipe suggestions */}
        <section className="suggestion-section">
          <div className="suggestion-heading">
            <span className="eyebrow">MAKE SOMETHING DELICIOUS</span>
            <h2>What Can I Cook?</h2>
            <p>
              Enter the ingredients you have and discover recipes you can prepare.
            </p>
          </div>

          <form
            onSubmit={handleFindRecipes}
            className="suggestion-form"
          >
            <textarea
              value={availableIngredients}
              onChange={(event) => {
                setAvailableIngredients(event.target.value)
                setSuggestionError('')
              }}
              placeholder="Enter ingredients separated by commas or new lines. Example: egg, onion, tomato"
              rows={3}
            />

            <button
              type="submit"
              className="primary-button"
              disabled={suggestionLoading}
            >
              {suggestionLoading ? 'Finding recipes...' : 'Find Recipes'}
            </button>
          </form>

          {suggestionError && (
            <div className="error-message">
              {suggestionError}
            </div>
          )}

          {hasSearched && !suggestionLoading && !suggestionError && (
            <div className="suggestion-results">
              <h3>
                Suggested Recipes ({suggestions.length})
              </h3>

              {suggestions.length === 0 ? (
                <p>
                  No matching recipes found. Try adding more ingredients.
                </p>
              ) : (
                <div className="recipe-grid">
                  {suggestions.map((recipe) => (
                    <article
                      className="recipe-card"
                      key={recipe.id}
                    >
                      <div className="recipe-image">
                        {recipe.image ? (
                          <img
                            src={recipe.image}
                            alt={recipe.title}
                            onError={(event) => {
                              event.currentTarget.style.display = 'none'
                            }}
                          />
                        ) : (
                          <div className="image-placeholder">
                            <Utensils size={35} />
                          </div>
                        )}

                        <span className="recipe-category">
                          {recipe.match_percent}% match
                        </span>
                      </div>

                      <div className="recipe-info">
                        <h3>{recipe.title}</h3>

                        <p>
                          <strong>Available:</strong>{' '}
                          {recipe.matched.join(', ')}
                        </p>

                        <p>
                          <strong>Missing:</strong>{' '}
                          {recipe.missing.join(', ') || 'None'}
                        </p>

                        <button
                          className="primary-button"
                          type="button"
                          onClick={() => openSuggestedRecipe(recipe.id)}
                        >
                          View Recipe
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        <section className="recipes-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">EXPLORE YOUR COLLECTION</span>

              <h2>
                {activePage === 'Favourites'
                  ? 'Your saved recipes'
                  : activePage === 'To Try'
                    ? 'Recipes to Try'
                    : "What's Cooking, Bestie?"}
              </h2>
            </div>

            <span className="recipe-count">
              {filteredRecipes.length} recipes
            </span>
          </div>

          <div className="toolbar">
            <div className="search-box">
              <Search size={19} />

              <input
                type="text"
                placeholder="Search recipes or ingredients..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <div className="filter-label">
              <SlidersHorizontal size={17} />
              Filter
            </div>
          </div>

          <div className="category-list">
            {categories.map((item) => (
              <button
                key={item}
                className={
                  category === item ? 'category active' : 'category'
                }
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="category-list meal-type-list">
            {mealTypes.map((item) => (
              <button
                key={item}
                className={
                  mealType === item ? 'category active' : 'category'
                }
                onClick={() => setMealType(item)}
              >
                {item === 'All' ? 'All meal types' : item}
              </button>
            ))}
          </div>

          <div className="category-list food-type-list">
            {foodTypes.map((item) => (
              <button
                key={item}
                className={
                  foodType === item ? 'category active' : 'category'
                }
                onClick={() => setFoodType(item)}
              >
                {item === 'All' ? 'All food types' : item}
              </button>
            ))}
          </div>

          {error && (
            <div className="error-message">{error}</div>
          )}

          {loading ? (
            <div className="empty-state">Loading your recipes...</div>
          ) : filteredRecipes.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <ChefHat size={35} />
              </div>

              <h3>No recipes found</h3>

              <p>
                Add a recipe or change your search filters.
              </p>

              <button
                className="primary-button"
                onClick={openAddForm}
              >
                <Plus size={18} />
                Add a recipe
              </button>
            </div>
          ) : (
            <div className="recipe-grid">
              {filteredRecipes.map((recipe) => (
                <article className="recipe-card" key={recipe.id}>
                  <div
                    className="recipe-image"
                    onClick={() => setSelectedRecipe(recipe)}
                  >
                    {recipe.image ? (
                      <img
                        src={recipe.image}
                        alt={recipe.title}
                        onError={(event) => {
                          event.currentTarget.style.display = 'none'
                        }}
                      />
                    ) : (
                      <div className="image-placeholder">
                        <Utensils size={35} />
                      </div>
                    )}

                    <span className="recipe-category">
                      {recipe.category}
                    </span>

                    <button
                      className={
                        favourites.includes(recipe.id)
                          ? 'favourite-button saved'
                          : 'favourite-button'
                      }
                      title="Save recipe"
                      onClick={(event) => {
                        event.stopPropagation()
                        toggleFavourite(recipe.id)
                      }}
                    >
                      <Heart
                        size={18}
                        fill={
                          favourites.includes(recipe.id)
                            ? 'currentColor'
                            : 'none'
                        }
                      />
                    </button>

                    <button
                      className="delete-button"
                      title="Delete recipe"
                      onClick={(event) => {
                        event.stopPropagation()
                        handleDelete(recipe.id)
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div
                    className="recipe-info"
                    onClick={() => setSelectedRecipe(recipe)}
                  >
                    <div className="recipe-meta">
                      <span>RECIPE #{recipe.id}</span>

                      <span
                        className={
                          recipe.status === 'Tried'
                            ? 'status tried'
                            : 'status to-try'
                        }
                      >
                        {recipe.status}
                      </span>
                    </div>

                    <h3>{recipe.title}</h3>

                    <p>{recipe.ingredients}</p>

                    <div className="recipe-classifications">
                      <span>{recipe.meal_type || 'Meal type not set'}</span>
                      <span>{recipe.food_type || 'Food type not set'}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      {selectedRecipe && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedRecipe(null)}
        >
          <div
            className="recipe-modal detail-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <span className="eyebrow">YOUR RECIPE</span>
                <h2>{selectedRecipe.title}</h2>
              </div>

              <div className="modal-actions">
                <button
                  className="primary-button"
                  onClick={() => handleEdit(selectedRecipe)}
                >
                  Edit recipe
                </button>

                <button
                  className="close-button"
                  onClick={() => setSelectedRecipe(null)}
                >
                  <X size={21} />
                </button>
              </div>
            </div>

            {selectedRecipe.image && (
              <img
                className="detail-image"
                src={selectedRecipe.image}
                alt={selectedRecipe.title}
              />
            )}

            <div className="recipe-category-detail">
              <span>Category: {selectedRecipe.category}</span>
              <span>Meal Type: {selectedRecipe.meal_type || 'Not set'}</span>
              <span>Food Type: {selectedRecipe.food_type || 'Not set'}</span>
            </div>

            <div className="detail-content">
              <h3>Ingredients</h3>
              <p>{selectedRecipe.ingredients}</p>

              <h3>Cooking steps</h3>
              <p>{selectedRecipe.steps}</p>
            </div>

            {similarRecipes.length > 0 && (
              <div className="similar-recipes">
                <h3>You May Also Like</h3>

                <div className="similar-recipes-grid">
                  {similarRecipes.map((recipe) => (
                    <button
                      key={recipe.id}
                      type="button"
                      className="similar-recipe-card"
                      onClick={() => setSelectedRecipe(recipe)}
                    >
                      {recipe.image ? (
                        <img
                          src={recipe.image}
                          alt={recipe.title}
                          onError={(event) => {
                            event.currentTarget.style.display = 'none'
                          }}
                        />
                      ) : (
                        <div className="image-placeholder">
                          <Utensils size={25} />
                        </div>
                      )}

                      <strong>{recipe.title}</strong>

                      <span>
                        {recipe.commonCount} ingredients in common
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showForm && (
        <div
          className="modal-overlay"
          onClick={closeForm}
        >
          <div
            className="recipe-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <span className="eyebrow">
                  {editingRecipe !== null
                    ? 'UPDATE YOUR COLLECTION'
                    : 'ADD TO YOUR COLLECTION'}
                </span>

                <h2>
                  {editingRecipe !== null ? 'Edit recipe' : 'New recipe'}
                </h2>
              </div>

              <button
                className="close-button"
                onClick={closeForm}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {error && (
                <div className="error-message">
                  {error}
                </div>
              )}

              <label>
                Recipe name

                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Homemade pasta"
                  minLength="2"
                  maxLength="200"
                  required
                />
              </label>

              <label>
                Image URL

                <input
                  name="image"
                  type="text"
                  value={form.image}
                  onChange={handleChange}
                  placeholder="https://example.com/recipe.jpg"
                />
              </label>

              <label>
                Ingredients

                <textarea
                  name="ingredients"
                  value={form.ingredients}
                  onChange={handleChange}
                  placeholder="List your ingredients..."
                  required
                />
              </label>

              <label>
                Cooking steps

                <textarea
                  name="steps"
                  value={form.steps}
                  onChange={handleChange}
                  placeholder="Describe how to prepare it..."
                  required
                />
              </label>

              <div className="form-row">
                <label>
                  Meal Type

                  <select
                    name="meal_type"
                    value={form.meal_type}
                    onChange={handleChange}
                  >
                    {mealTypes
                      .filter((item) => item !== 'All')
                      .map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                  </select>
                </label>

                <label>
                  Food Type

                  <select
                    name="food_type"
                    value={form.food_type}
                    onChange={handleChange}
                  >
                    <option value="Auto Detect">Auto Detect</option>
                    {foodTypes
                      .filter((item) => item !== 'All')
                      .map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                  </select>
                </label>
              </div>

              <div className="form-row">
                <label>
                  Category

                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                  >
                    <option value="Auto Detect">Auto Detect</option>
                    {categories
                      .filter((item) => item !== 'All')
                      .map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                  </select>
                </label>

                <label>
                  Status

                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option value="To Try">To Try</option>
                    <option value="Tried">Tried</option>
                  </select>
                </label>
              </div>

              <button
                className="primary-button submit-button"
                type="submit"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingRecipe !== null
                    ? 'Update recipe'
                    : 'Save recipe'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
