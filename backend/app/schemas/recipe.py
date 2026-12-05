
from typing import Optional

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    model_validator,
    field_validator
)


NON_VEG_INGREDIENTS = {
    "chicken", "fish", "prawn", "prawns", "shrimp",
    "crab", "lobster", "mutton", "beef", "pork",
    "meat", "turkey", "duck", "bacon", "sausage",
    "anchovy", "sardine", "tuna", "salmon", "egg", "eggs"
}


CATEGORY_KEYWORDS = {
    "Cakes": [
        "cake", "cupcake", "cheesecake", "brownie",
        "muffin", "sponge cake"
    ],
    "Milkshakes": [
        "milkshake", "milk shake", "thick shake"
    ],
    "Beverages": [
        "juice", "smoothie", "lemonade", "coffee",
        "tea", "lassi", "cooler", "drink", "mocktail"
    ],
    "Dessert": [
        "dessert", "payasam", "pudding", "ice cream",
        "halwa", "gulab jamun", "rasmalai", "kheer",
        "custard"
    ]
}


def detect_food_type(ingredients):
    if not ingredients:
        return None

    words = ingredients.lower().replace(",", " ").split()

    for word in words:
        cleaned = word.strip(" .;:()[]")

        if cleaned in NON_VEG_INGREDIENTS:
            return "Non-Veg"

    return "Veg"


def detect_category(title, ingredients):
    text = f"{title} {ingredients}".lower()

    for category in ["Cakes", "Milkshakes", "Beverages", "Dessert"]:
        for keyword in CATEGORY_KEYWORDS[category]:
            if keyword in text:
                return category

    return "Main Course"


class RecipeCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    ingredients: str = Field(..., min_length=1)
    steps: str = Field(..., min_length=1)

    category: Optional[str] = Field(
        "Auto Detect",
        max_length=50
    )

    meal_type: Optional[str] = Field(None, max_length=50)
    food_type: Optional[str] = Field("Auto Detect", max_length=50)

    image: Optional[str] = None
    status: str = "To Try"

    @field_validator("title", "ingredients", "steps")
    @classmethod
    def validate_text(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("This field cannot contain only spaces.")

        return value

    @model_validator(mode="after")
    def set_recipe_types(self):
        if not self.food_type or self.food_type == "Auto Detect":
            self.food_type = detect_food_type(self.ingredients)

        if not self.category or self.category == "Auto Detect":
            self.category = detect_category(
                self.title,
                self.ingredients
            )

        return self


class RecipeUpdate(BaseModel):
    title: Optional[str] = Field(
        None,
        min_length=2,
        max_length=200
    )

    ingredients: Optional[str] = None
    steps: Optional[str] = None

    category: Optional[str] = Field(None, max_length=50)
    meal_type: Optional[str] = Field(None, max_length=50)
    food_type: Optional[str] = Field(None, max_length=50)

    image: Optional[str] = None
    status: Optional[str] = None

    @field_validator("title", "ingredients", "steps")
    @classmethod
    def validate_text(cls, value):
        if value is None:
            return value

        value = value.strip()

        if not value:
            raise ValueError("This field cannot contain only spaces.")

        return value


class RecipeResponse(BaseModel):
    id: int
    title: str
    ingredients: str
    steps: str

    category: str
    meal_type: Optional[str]
    food_type: Optional[str]

    image: Optional[str]
    status: str

    model_config = ConfigDict(from_attributes=True)

