
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.database import Base, engine
from app.models.recipe import Recipe
from app.routes.recipes import router as recipe_router


Base.metadata.create_all(bind=engine)


def seed_sample_recipes():
    with Session(bind=engine) as db:
        if db.query(Recipe).count() > 0:
            return

        recipes = [
            Recipe(
                title="Chicken Biryani",
                ingredients="Chicken, rice, onion, tomato, yogurt, spices",
                steps="Marinate the chicken. Cook the rice. Prepare the masala. Layer the rice and chicken, then cook until done.",
                image="/images/chicken-biryani.jpg",
                category="Main Course",
                meal_type="Lunch",
                food_type="Non-Veg",
                status="To Try"
            ),
            Recipe(
                title="Masala Dosa",
                ingredients="Dosa batter, potato, onion, mustard seeds, curry leaves",
                steps="Prepare the potato masala. Spread dosa batter on a hot pan. Add the masala and fold the dosa.",
                image="/images/masala-dosa.jpg",
                category="Main Course",
                meal_type="Breakfast",
                food_type="Veg",
                status="To Try"
            ),
            Recipe(
                title="Palada Payasam",
                ingredients="Rice ada, milk, sugar, cardamom, ghee",
                steps="Cook the rice ada. Add milk and sugar. Simmer until thick and finish with cardamom.",
                image="/images/palada-payasam.png",
                category="Dessert",
                meal_type="Anytime",
                food_type="Veg",
                status="To Try"
            ),
            Recipe(
                title="Vegetable Pulao",
                ingredients="Rice, carrot, beans, peas, onion, spices",
                steps="Saute the vegetables and spices. Add washed rice and water. Cook until the rice is soft.",
                image="/images/vegetable-pulao.png",
                category="Main Course",
                meal_type="Lunch",
                food_type="Veg",
                status="To Try"
            ),
            Recipe(
                title="Chicken Cutlet",
                ingredients="Chicken, potato, onion, breadcrumbs, spices",
                steps="Cook and shred the chicken. Mix with mashed potato and spices. Shape into cutlets, coat with breadcrumbs and fry.",
                image="/images/chicken-cutlet.png",
                category="Fast Food",
                meal_type="Snacks",
                food_type="Non-Veg",
                status="To Try"
            ),
            Recipe(
                title="Strawberry Milkshake",
                ingredients="Strawberries, milk, sugar, ice cream",
                steps="Add all ingredients to a blender. Blend until smooth and serve chilled.",
                image="/images/strawberry-milkshake.png",
                category="Beverages",
                meal_type="Anytime",
                food_type="Veg",
                status="To Try"
            )
        ]

        db.add_all(recipes)
        db.commit()


seed_sample_recipes()


app = FastAPI(
    title="Recipe Manager API",
    description="API for managing recipes",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173"
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(recipe_router)


@app.get("/")
def home():
    return {"message": "Recipe Manager API is running"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}

