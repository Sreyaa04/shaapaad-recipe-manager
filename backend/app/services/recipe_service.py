
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.recipe import Recipe
from app.schemas.recipe import (
    RecipeCreate,
    RecipeUpdate,
    detect_food_type,
    detect_category
)


def check_duplicate(
    db: Session,
    title: str,
    exclude_id: int = None
):
    query = db.query(Recipe).filter(
        Recipe.title.ilike(title.strip())
    )

    if exclude_id is not None:
        query = query.filter(Recipe.id != exclude_id)

    existing_recipe = query.first()

    if existing_recipe is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A recipe with this title already exists."
        )


def create_recipe(db: Session, recipe_data: RecipeCreate):
    check_duplicate(db, recipe_data.title)

    recipe = Recipe(**recipe_data.model_dump())

    db.add(recipe)
    db.commit()
    db.refresh(recipe)

    return recipe


def get_all_recipes(db: Session):
    return db.query(Recipe).order_by(Recipe.id.desc()).all()


def get_recipe_by_id(db: Session, recipe_id: int):
    return db.query(Recipe).filter(
        Recipe.id == recipe_id
    ).first()


def update_recipe(
    db: Session,
    recipe_id: int,
    recipe_data: RecipeUpdate
):
    recipe = get_recipe_by_id(db, recipe_id)

    if recipe is None:
        return None

    update_data = recipe_data.model_dump(exclude_unset=True)

    if "title" in update_data:
        check_duplicate(
            db,
            update_data["title"],
            exclude_id=recipe_id
        )

    ingredients = update_data.get(
        "ingredients",
        recipe.ingredients
    )

    title = update_data.get(
        "title",
        recipe.title
    )

    if update_data.get("food_type") == "Auto Detect":
        update_data["food_type"] = detect_food_type(ingredients)

    elif "ingredients" in update_data and "food_type" not in update_data:
        update_data["food_type"] = detect_food_type(ingredients)

    if update_data.get("category") == "Auto Detect":
        update_data["category"] = detect_category(
            title,
            ingredients
        )

    for key, value in update_data.items():
        setattr(recipe, key, value)

    db.commit()
    db.refresh(recipe)

    return recipe


def delete_recipe(db: Session, recipe_id: int):
    recipe = get_recipe_by_id(db, recipe_id)

    if recipe is None:
        return False

    db.delete(recipe)
    db.commit()

    return True
