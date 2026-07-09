# Smart Recipe Finder

Type in the ingredients you have on hand and instantly see recipes you can make, powered by the [Spoonacular API](https://spoonacular.com/food-api).

## How it works

- **Frontend** (`templates/index.html`, `static/style.css`, `static/script.js`) — a simple form takes a comma-separated ingredient list, fetches results from the backend, and renders them as a responsive card grid. Clicking a card opens a modal with full ingredients and instructions.
- **Backend** (`app.py`) — a Flask server that proxies requests to Spoonacular. Your API key lives only in `.env` on the server and is never sent to the browser.

## Setup

1. **Install dependencies**

   ```bash
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```

2. **Get a free Spoonacular API key**

   Sign up at [spoonacular.com/food-api](https://spoonacular.com/food-api) and copy your API key from the dashboard.

3. **Add your key**

   ```bash
   cp .env.example .env
   ```

   Then open `.env` and replace `your_api_key_here` with your real key.

4. **Run the app**

   ```bash
   python app.py
   ```

   Visit [http://localhost:5000](http://localhost:5000).

## API endpoints

| Route                     | Description                                      |
|---------------------------|---------------------------------------------------|
| `GET /api/recipes?ingredients=egg,tomato` | Returns recipes matching the given ingredients |
| `GET /api/recipe/<id>`    | Returns full details (ingredients, instructions) for one recipe |

## Notes

- The free Spoonacular tier has a daily quota (150 requests/day at time of writing). The app surfaces a friendly message if you hit it.
- `.env` is gitignored so your key never gets committed.
