from sqlalchemy import Column, Integer, String, Text
from app.database import Base


class Recipe(Base):
    __tablename__ = "recipes"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False, index=True)
    ingredients = Column(Text, nullable=False)
    steps = Column(Text, nullable=False)
    image = Column(String(255), nullable=True)

    category = Column(String(50), nullable=False, default="Main Course")
    meal_type = Column(String(50), nullable=True)
    food_type = Column(String(50), nullable=True)

    status = Column(String(20), default="To Try", nullable=False)
