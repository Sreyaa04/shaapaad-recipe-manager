
import re

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.schemas.recipe import (
    RecipeCreate,
    RecipeUpdate,
    RecipeResponse
)
from app.services import recipe_service


router = APIRouter(prefix="/api/recipes", tags=["Recipes"])


def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


def normalize_ingredient(item):
    item = item.lower().strip()

    # Remove preparation instructions.
    ignored_phrases = [
        "finely chopped",
        "chopped",
        "diced",
        "sliced",
        "minced",
        "grated",
        "crushed",
        "beaten",
        "for garnish",
        "for frying",
        "as required",
        "to taste",
    ]

    for phrase in ignored_phrases:
        item = re.sub(
            r"\b" + re.escape(phrase) + r"\b",
            "",
            item
        )

    # Remove text inside parentheses.
    item = re.sub(r"\([^)]*\)", "", item)

    # Remove quantities and measurements.
    item = re.sub(
        r"\b\d+(?:[./]\d+)?(?:\s*½|\s*¼|\s*¾)?\b|[¼½¾]",
        " ",
        item
    )

    units = [
        "cups?", "tablespoons?", "tbsp", "teaspoons?", "tsp",
        "grams?", "g", "kg", "ml", "litres?", "liters?",
        "medium", "small", "large", "pieces?", "cloves?",
        "sprigs?", "pinches?"
    ]

    for unit in units:
        item = re.sub(r"\b" + unit + r"\b", " ", item)

    # Remove common instruction words.
    item = re.sub(r"\b(optional|cooled|beaten)\b", " ", item)

    item = re.sub(r"\s+", " ", item)
    item = item.strip(" .,:;-")

    # Normalize common plural forms.
    plural_map = {
        "eggs": "egg",
        "onions": "onion",
        "potatoes": "potato",
        "tomatoes": "tomato",
        "chillies": "chilli",
        "chilies": "chili",
        "leaves": "leaf",
        "berries": "berry",
    }

    words = item.split()

    if words:
        last_word = words[-1]

        if last_word in plural_map:
            words[-1] = plural_map[last_word]
        elif last_word.endswith("s") and not last_word.endswith("ss"):
            words[-1] = last_word[:-1]

    return " ".join(words).strip()


def split_ingredients(text):
    parts = re.split(r"[,\n]", text or "")

    ingredients = []

    for part in parts:
        # Remove dash separators between ingredient and quantity.
        part = re.sub(r"\s*[–—]\s*", " ", part)

        # Separate simple combined entries.
        sub_parts = re.split(r"\s+and\s+", part, flags=re.IGNORECASE)

        for sub_part in sub_parts:
            item = normalize_ingredient(sub_part)

            if item:
                ingredients.append(item)

    return ingredients


def ingredient_matches(user_item, recipe_item):
    return user_item == recipe_item


@router.post(
    "/",
    response_model=RecipeResponse,
    status_code=status.HTTP_201_CREATED
)
def create_recipe(
    recipe_data: RecipeCreate,
    db: Session = Depends(get_db)
):
    return recipe_service.create_recipe(db, recipe_data)


@router.get("/", response_model=list[RecipeResponse])
def get_all_recipes(db: Session = Depends(get_db)):
    return recipe_service.get_all_recipes(db)


# Ingredient suggestions
# Keep this route before /{recipe_id}.
@router.get("/suggest")
def suggest_recipes(
    have: str,
    db: Session = Depends(get_db)
):
    user_items = split_ingredients(have)

    if not user_items:
        return []

    recipes = recipe_service.get_all_recipes(db)

    results = []

    for recipe in recipes:
        recipe_items = split_ingredients(recipe.ingredients)

        if not recipe_items:
            continue

        matched = []
        missing = []

        for item in recipe_items:
            found = any(
                ingredient_matches(user_item, item)
                for user_item in user_items
            )

            if found:
                matched.append(item)
            else:
                missing.append(item)

        if matched:
            total = len(recipe_items)

            results.append({
                "id": recipe.id,
                "title": recipe.title,
                "image": recipe.image,
                "matched": matched,
                "missing": missing,
                "matched_count": len(matched),
                "total_ingredients": total,
                "match_percent": round(
                    len(matched) * 100 / total
                )
            })

    results.sort(
        key=lambda recipe: recipe["match_percent"],
        reverse=True
    )

    return results


@router.get("/{recipe_id}", response_model=RecipeResponse)
def get_recipe(recipe_id: int, db: Session = Depends(get_db)):
    recipe = recipe_service.get_recipe_by_id(db, recipe_id)

    if recipe is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Recipe not found"
        )

    return recipe


@router.put("/{recipe_id}", response_model=RecipeResponse)
def update_recipe(
    recipe_id: int,
    recipe_data: RecipeUpdate,
    db: Session = Depends(get_db)
):
    recipe = recipe_service.update_recipe(
        db,
        recipe_id,
        recipe_data
    )

    if recipe is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Recipe not found"
        )

    return recipe


@router.delete("/{recipe_id}")
def delete_recipe(recipe_id: int, db: Session = Depends(get_db)):
    deleted = recipe_service.delete_recipe(db, recipe_id)

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Recipe not found"
        )

    return {"message": "Recipe deleted successfully"}
