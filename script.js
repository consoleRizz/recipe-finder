const Search_Api_Url = "https://www.themealdb.com/api/json/v1/1/search.php?s=";

const Random_Api_Url = "https://www.themealdb.com/api/json/v1/1/random.php";

const Lookup_Api_Url = "https://www.themealdb.com/api/json/v1/1/lookup.php?i=";

const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const resultGrid = document.querySelector("#result-grid");
const messageArea = document.querySelector("#message-area");
const randomBtn = document.querySelector(".random-button");
const modal = document.querySelector("#recipe-modal");
const modalContent = document.querySelector("#recipe-details-content");
const modalClosebtn = document.querySelector("#modal-close-btn");

searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  let searchTerm = searchInput.value.trim();

  if (searchTerm) {
    searchRecipe(searchTerm);
  } else {
    showMessage("Please Enter a search term", true);
  }
});

async function searchRecipe(query) {
  showMessage(`Searching for ${query}......`, false, true);
  resultGrid.innerHTML = "";
  try {
    const response = await fetch(`${Search_Api_Url}${query}`);

    const data = await response.json();

    console.log(data);
    clearMessage();
    if (data.meals) {
      displayRecipe(data.meals);
    } else {
      showMessage(`No recipe found for ${query}....`, false, true);
    }
  } catch (error) {
    showMessage("something went wrong, please try again....", true);
  }
}

function showMessage(message, isError = false, isLoading = false) {
  messageArea.textContent = message;
  if (isError) {
    messageArea.classList.add("error");
  }
  if (isLoading) {
    messageArea.classList.add("loading");
  }
}

function clearMessage() {
  messageArea.textContent = "";
  messageArea.className = "message";
}
function displayRecipe(recipes) {
  if (!recipes || recipes.length === 0) {
    showMessage(`No recipe to display`);
  }

  recipes.forEach((recipe) => {
    const recipeDiv = document.createElement("div");
    recipeDiv.classList.add("recipe-item");
    recipeDiv.dataset.id = recipe.idMeal;

    recipeDiv.innerHTML = `
    
    <img src="${recipe.strMealThumb}" alt="${recipe.strMeal} " loading ="lazy">
    <h3>${recipe.strMeal}</h3>
   
    `;
    resultGrid.appendChild(recipeDiv);
  });
}

randomBtn.addEventListener("click", randomRecipe);

async function randomRecipe() {
  showMessage(`Searching for a random recipe......`, false, true);
  resultGrid.innerHTML = "";
  try {
    const response = await fetch(Random_Api_Url);
    const data = await response.json();
    console.log(data);
    clearMessage();
    if (data.meals && data.meals.length > 0) {
      displayRecipe(data.meals);
    }
  } catch (error) {
    showMessage(`Check your network connection.....`, true, false);
  }
}

function openModal() {
  modal.classList.remove("hidden");
  document.body.style.overflow = `hidden`;
}

function closeModal() {
  modal.classList.add("hidden");
  document.body.style.overflow = "";
}

resultGrid.addEventListener("click", (e) => {
  const card = e.target.closest(".recipe-item");
  if (card) {
    let recipeId = card.dataset.id;
    getRecipeDetails(recipeId);
  }
});

async function getRecipeDetails(id) {
  openModal();
  modalContent.innerHTML = `<P class ="message loading" > Loading details </P>`;

  try {
    const response = await fetch(Lookup_Api_Url + id);
    const data = await response.json();
    console.log(data);
    if (data.meals && data.meals.length > 0) {
      displayRecipeDetails(data.meals[0]);
    } else {
      modalContent.innerHTML = `<p class = "message error"> could not load recipe details.</p>
     
    `;
    }
  } catch (error) {
    modalContent.innerHTML = `<P class ="message error"> Failed to load recipe details. check your internet connection</P>`;
  }
}

modalClosebtn.addEventListener("click", closeModal);

function displayRecipeDetails(recipe) {
  const ingredient = [];
  for (let i = 1; i <= 20; i++) {
    const ingredientName = recipe[`strIngredient${i}`]?.trim();
    const ingredientMeasure = recipe[`strMeasure${i}`]?.trim();

    if (ingredientName) {
      ingredient.push(`<li>  ${ingredientMeasure} ${ingredientName}</li>`);
    } else {
      break;
    }
  }

  const Category = recipe.strCategory
    ? `<h3>Category: ${recipe.strCategory}</h3>`
    : "";
  // if the recipe.strCategory is not empty, then we will display the category, otherwise we will display an empty string.
  const Area = recipe.strArea ? `<h3>Area: ${recipe.strArea}</h3>` : "";
  const ingredientList =
    ingredient.length > 0
      ? `<h3>Ingredients</h3><ul>${ingredient.join("")}</ul>`
      : "<p>No ingredients listed.</p>";
  const instructions = `<h3>Instructions</h3><p>${recipe.strInstructions ? recipe.strInstructions.replace(/\r?\n/g, "<br>") : "No instructions available."}</p>`;
  const youtubeLink = recipe.strYoutube
    ? `<h3>Video Tutorial</h3><div class = "video-wrapper"><a href="${recipe.strYoutube}" target="_blank">Watch on YouTube</a> </div>`
    : "";
  const sourceLink = recipe.strSource
    ? `<h3>Source</h3><div class = "source-wrapper"><a href="${recipe.strSource}" target="_blank">View Source</a> </div>`
    : "";

  modalContent.innerHTML = `
    <h2>${recipe.strMeal}</h2>
    <img src="${recipe.strMealThumb}" alt="${recipe.strMeal}">
    ${Category}
    ${Area}
    ${ingredientList}
    ${instructions}
    ${youtubeLink}
    ${sourceLink}
  `;
}
