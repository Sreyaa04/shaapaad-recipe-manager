
# Shaapaad – Recipe Manager

Shaapaad is a full-stack recipe management application that helps users organize their recipes, explore their collection, and discover dishes based on the ingredients they have available.

**Demo Video:** [Watch the project demo](https://youtu.be/ol8BFf9U9Pw)

**Project Documentation:** [Shaapaad Project Documentation](docs/Shaapaad_Project_Documentation.pdf)

**GitHub Repository:** [Shaapaad – Recipe Manager](https://github.com/Sreyaa04/shaapaad-recipe-manager)

## Features

- Add, view, edit, and delete recipes.
- Store recipe names, ingredients, cooking steps, and image URLs.
- Search recipes by name or ingredients.
- Filter recipes by category, meal type, and food type.
- Save and manage favourite recipes.
- Maintain a separate collection of recipes marked as To Try.
- Load sample recipes automatically when the database is empty.

## Additional Features

- **What Can I Cook?** – Find recipes using the ingredients currently available.
- **Ingredient Matching** – View matched ingredients, missing ingredients, and a match percentage.
- **Similar Recipes** – Discover recipes that share common ingredients.
- **Automatic Detection** – Detect vegetarian or non-vegetarian food types and identify recipe categories based on recipe information.

The ingredient matching, similarity suggestions, and automatic detection features use rule-based logic.

## Technologies Used

### Frontend

- React
- Vite
- JavaScript
- React Router
- Axios
- Lucide React
- CSS

### Backend

- Python
- FastAPI
- SQLAlchemy
- Pydantic
- SQLite

## Project Structure

```text
shaapaad-recipe-manager/
├── backend/
│   ├── app/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── schemas/
│   │   └── services/
│   ├── main.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   │   └── images/
│   ├── src/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── App.css
│   └── package.json
│
├── screenshots/
│   ├── 01-discover.png
│   ├── 02-recipe-details.png
│   ├── 03-add-recipe.png
│   ├── 04-what-can-i-cook.png
│   ├── 05-similar-recipes.png
│   ├── 06-to-try.png
│   ├── 07-favourites.png
│   ├── 08-search-and-filtering.png
│   └── 09-auto-detect-food-type-and-category.png
│
├── docs/
│   └── Shaapaad_Project_Documentation.pdf
│
└── README.md
```

## Running the Project Locally

### Prerequisites

- Python 3
- Node.js
- npm

### 1. Clone the Repository

```bash
git clone https://github.com/Sreyaa04/shaapaad-recipe-manager.git
cd shaapaad-recipe-manager
```

### 2. Start the Backend

Open a terminal and run:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

The backend runs at:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 3. Start the Frontend

Open a second terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite. It is usually:

`http://localhost:5173`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/recipes/` | Create a recipe |
| GET | `/api/recipes/` | Retrieve all recipes |
| GET | `/api/recipes/suggest` | Find recipes using available ingredients |
| GET | `/api/recipes/{recipe_id}` | Retrieve a recipe by ID |
| PUT | `/api/recipes/{recipe_id}` | Update a recipe |
| DELETE | `/api/recipes/{recipe_id}` | Delete a recipe |

## Application Screenshots

### 1. Discover Recipes

![Discover Recipes](screenshots/01-discover.png)

### 2. Recipe Details

![Recipe Details](screenshots/02-recipe-details.png)

### 3. Add Recipe

![Add Recipe](screenshots/03-add-recipe.png)

### 4. What Can I Cook?

![What Can I Cook](screenshots/04-what-can-i-cook.png)

### 5. Similar Recipes

![Similar Recipes](screenshots/05-similar-recipes.png)

### 6. To Try

![To Try](screenshots/06-to-try.png)

### 7. Favourites

![Favourites](screenshots/07-favourites.png)

### 8. Search and Filtering

![Search and Filtering](screenshots/08-search-and-filtering.png)

### 9. Automatic Food Type and Category Detection

![Automatic Detection](screenshots/09-auto-detect-food-type-and-category.png)

## Database

The application uses SQLite for data storage and SQLAlchemy for database operations. Sample recipes are inserted automatically when the database is empty.

## Author

**Sreya E.**
