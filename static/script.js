const form = document.getElementById("search-form");
const input = document.getElementById("ingredients-input");
const grid = document.getElementById("recipe-grid");
const statusMessage = document.getElementById("status-message");
const modal = document.getElementById("recipe-modal");
const modalBody = document.getElementById("modal-body");
const modalClose = document.getElementById("modal-close");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const ingredients = input.value.trim();
  if (!ingredients) return;
  await searchRecipes(ingredients);
});

modalClose.addEventListener("click", closeModal);
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeModal();
});

async function searchRecipes(ingredients) {
  setStatus("Searching for recipes…");
  grid.innerHTML = "";
  setSubmitDisabled(true);

  try {
    const response = await fetch(`/api/recipes?ingredients=${encodeURIComponent(ingredients)}`);
    const data = await response.json();

    if (!response.ok) {
      setStatus(data.error || "Something went wrong.", true);
      return;
    }

    if (data.length === 0) {
      setStatus("No recipes found for those ingredients. Try different ones.");
      return;
    }

    setStatus("");
    renderRecipes(data);
  } catch (err) {
    setStatus("Network error. Is the server running?", true);
  } finally {
    setSubmitDisabled(false);
  }
}

function renderRecipes(recipes) {
  grid.innerHTML = "";
  for (const recipe of recipes) {
    const card = document.createElement("article");
    card.className = "recipe-card";
    card.addEventListener("click", () => openRecipe(recipe.id));

    const img = document.createElement("img");
    img.src = recipe.image || "";
    img.alt = recipe.title;
    img.loading = "lazy";

    const body = document.createElement("div");
    body.className = "card-body";

    const title = document.createElement("h3");
    title.textContent = recipe.title;

    const tags = document.createElement("div");
    tags.className = "ingredient-tags";

    const used = document.createElement("span");
    used.className = "tag used";
    used.textContent = `${recipe.usedIngredientCount} you have`;

    const missed = document.createElement("span");
    missed.className = "tag missed";
    missed.textContent = `${recipe.missedIngredientCount} missing`;

    tags.append(used, missed);
    body.append(title, tags);
    card.append(img, body);
    grid.append(card);
  }
}

async function openRecipe(id) {
  modal.hidden = false;
  modalBody.innerHTML = "<p>Loading recipe…</p>";

  try {
    const response = await fetch(`/api/recipe/${id}`);
    const data = await response.json();

    if (!response.ok) {
      modalBody.innerHTML = `<p>${escapeHtml(data.error || "Could not load this recipe.")}</p>`;
      return;
    }

    renderRecipeDetails(data);
  } catch (err) {
    modalBody.innerHTML = "<p>Network error loading recipe.</p>";
  }
}

function renderRecipeDetails(recipe) {
  modalBody.innerHTML = "";

  const img = document.createElement("img");
  img.src = recipe.image || "";
  img.alt = recipe.title;

  const title = document.createElement("h2");
  title.textContent = recipe.title;

  const meta = document.createElement("p");
  meta.className = "modal-meta";
  const minutes = recipe.readyInMinutes ? `${recipe.readyInMinutes} min` : "Time unknown";
  const servings = recipe.servings ? `${recipe.servings} servings` : "";
  meta.textContent = [minutes, servings].filter(Boolean).join(" · ");

  const ingredientsHeading = document.createElement("h4");
  ingredientsHeading.textContent = "Ingredients";

  const ingredientsList = document.createElement("ul");
  for (const ingredient of recipe.ingredients) {
    const li = document.createElement("li");
    li.textContent = ingredient;
    ingredientsList.append(li);
  }

  const instructionsHeading = document.createElement("h4");
  instructionsHeading.textContent = "Instructions";

  const instructions = document.createElement("div");
  instructions.innerHTML = recipe.instructions;

  modalBody.append(img, title, meta, ingredientsHeading, ingredientsList, instructionsHeading, instructions);

  if (recipe.sourceUrl) {
    const link = document.createElement("a");
    link.href = recipe.sourceUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "View original recipe →";
    modalBody.append(link);
  }
}

function closeModal() {
  modal.hidden = true;
  modalBody.innerHTML = "";
}

function setStatus(message, isError = false) {
  statusMessage.hidden = !message;
  statusMessage.textContent = message;
  statusMessage.classList.toggle("error", isError);
}

function setSubmitDisabled(disabled) {
  form.querySelector("button").disabled = disabled;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
