
import axios from 'axios'

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  headers: {
    'Content-Type': 'application/json'
  }
})

export const getRecipes = async () => {
  const response = await api.get('/recipes/')
  return response.data
}

export const createRecipe = async (recipe) => {
  const response = await api.post('/recipes/', recipe)
  return response.data
}

export const updateRecipe = async (id, recipe) => {
  const response = await api.put(`/recipes/${id}`, recipe)
  return response.data
}

export const deleteRecipe = async (id) => {
  const response = await api.delete(`/recipes/${id}`)
  return response.data
}

// Find recipes using available ingredients.
export const getRecipeSuggestions = async (ingredients) => {
  const response = await api.get('/recipes/suggest', {
    params: {
      have: ingredients
    }
  })

  return response.data
}

export default api

