
# Shaapaad – Recipe Manager

Shaapaad is a recipe management application that helps users organize their recipes, explore their collection, and discover dishes based on the ingredients they have available.

## Features

- Add, view, edit and delete recipes.
- Store recipe names, ingredients, cooking steps and image URLs.
- Automatically detect vegetarian and non-vegetarian recipes.
- Automatically identify recipe categories.
- Search recipes by name or ingredients.
- Filter recipes by category, meal type and food type.
- Save and manage favourite recipes.
- Maintain a separate collection of recipes marked as To Try.
- Find recipes using available ingredients.
- View matched and missing ingredients with a match percentage.
- Discover similar recipes based on common ingredients.
- Load sample recipes automatically when the database is empty.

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
recipe-manager/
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
└── README.md
```

## Running the Project Locally

### Prerequisites

- Python 3
- Node.js and npm

### 1. Clone the Repository

```bash
git clone https://github.com/<YOUR_USERNAME>/<REPOSITORY_NAME>.git
cd <REPOSITORY_NAME>
```

### 2. Start the Backend

Open a terminal:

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

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite, usually:

`http://localhost:5173`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/recipes/` | Create a recipe |
| GET | `/api/recipes/` | Retrieve all recipes |
| GET | `/api/recipes/suggest` | Find recipes using available ingredients |
| GET | `/api/recipes/{recipe_id}` | Retrieve a recipe |
| PUT | `/api/recipes/{recipe_id}` | Update a recipe |
| DELETE | `/api/recipes/{recipe_id}` | Delete a recipe |

## Screenshots

Screenshots of the application will be added here.

## Database

The application uses SQLite with SQLAlchemy for database operations. Sample recipes are inserted automatically when the database is empty.

## Author

Developed as a Full Stack development project.
