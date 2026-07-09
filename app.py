import os

import requests
from dotenv import load_dotenv
from flask import Flask, jsonify, render_template, request

load_dotenv()

app = Flask(__name__)

SPOONACULAR_API_KEY = os.environ.get("SPOONACULAR_API_KEY")
SPOONACULAR_BASE_URL = "https://api.spoonacular.com/recipes"


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/recipes")
def find_recipes():
    if not SPOONACULAR_API_KEY:
        return jsonify(error="Server is missing SPOONACULAR_API_KEY. Add it to your .env file."), 500

    ingredients = request.args.get("ingredients", "").strip()
    if not ingredients:
        return jsonify(error="Please provide at least one ingredient."), 400

    try:
        response = requests.get(
            f"{SPOONACULAR_BASE_URL}/findByIngredients",
            params={
                "ingredients": ingredients,
                "number": 12,
                "ranking": 2,
                "ignorePantry": True,
                "apiKey": SPOONACULAR_API_KEY,
            },
            timeout=10,
        )
    except requests.RequestException:
        return jsonify(error="Could not reach the recipe service. Try again shortly."), 502

    if response.status_code == 402:
        return jsonify(error="Daily API quota reached. Try again tomorrow."), 402
    if not response.ok:
        return jsonify(error="The recipe service returned an error."), response.status_code

    recipes = [
        {
            "id": recipe["id"],
            "title": recipe["title"],
            "image": recipe.get("image"),
            "usedIngredientCount": recipe.get("usedIngredientCount", 0),
            "missedIngredientCount": recipe.get("missedIngredientCount", 0),
            "usedIngredients": [i["name"] for i in recipe.get("usedIngredients", [])],
            "missedIngredients": [i["name"] for i in recipe.get("missedIngredients", [])],
        }
        for recipe in response.json()
    ]
    return jsonify(recipes)


@app.route("/api/recipe/<int:recipe_id>")
def recipe_details(recipe_id):
    if not SPOONACULAR_API_KEY:
        return jsonify(error="Server is missing SPOONACULAR_API_KEY. Add it to your .env file."), 500

    try:
        response = requests.get(
            f"{SPOONACULAR_BASE_URL}/{recipe_id}/information",
            params={"apiKey": SPOONACULAR_API_KEY},
            timeout=10,
        )
    except requests.RequestException:
        return jsonify(error="Could not reach the recipe service. Try again shortly."), 502

    if response.status_code == 402:
        return jsonify(error="Daily API quota reached. Try again tomorrow."), 402
    if not response.ok:
        return jsonify(error="The recipe service returned an error."), response.status_code

    data = response.json()
    details = {
        "id": data["id"],
        "title": data["title"],
        "image": data.get("image"),
        "readyInMinutes": data.get("readyInMinutes"),
        "servings": data.get("servings"),
        "sourceUrl": data.get("sourceUrl"),
        "ingredients": [i["original"] for i in data.get("extendedIngredients", [])],
        "instructions": data.get("instructions") or "No instructions provided by the source recipe.",
    }
    return jsonify(details)


if __name__ == "__main__":
    app.run(debug=True, port=5000)
