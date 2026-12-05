import sqlite3

connection = sqlite3.connect("recipe_manager.db")
cursor = connection.cursor()

cursor.execute("PRAGMA table_info(recipes)")
columns = [row[1] for row in cursor.fetchall()]

if "meal_type" not in columns:
    cursor.execute(
        "ALTER TABLE recipes ADD COLUMN meal_type VARCHAR(50)"
    )

if "food_type" not in columns:
    cursor.execute(
        "ALTER TABLE recipes ADD COLUMN food_type VARCHAR(50)"
    )

# Move old classifications into the new fields.

cursor.execute("""
    UPDATE recipes
    SET food_type = category,
        category = 'Main Course'
    WHERE category IN ('Veg', 'Non-Veg')
""")

cursor.execute("""
    UPDATE recipes
    SET meal_type = category,
        category = 'Main Course'
    WHERE category IN ('Breakfast', 'Lunch', 'Dinner', 'Snacks')
""")

connection.commit()
connection.close()

print("Database migration completed successfully.")
