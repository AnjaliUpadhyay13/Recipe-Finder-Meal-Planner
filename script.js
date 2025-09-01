const API_KEY = "AIzaSyBntXnuGNXqFnJlNIFoZuCbjOV__mNDB7c";
  const MODEL = "gemini-1.5-flash";

  async function callGemini(prompt) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`;
    const body = { contents: [{ parts: [{ text: prompt }] }] };
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response";
  }

  async function searchRecipes() {
    const query = document.getElementById("searchInput").value;
    if (!query) { alert("Enter an ingredient!"); return; }
    const prompt = `Give me 3 simple recipes using ${query}. Format: Recipe Name, Ingredients, Steps.`;
    const text = await callGemini(prompt);
    const recipes = text.split("\n\n").filter(r => r.trim() !== "");
    displayRecipes(recipes, query);
  }

  function displayRecipes(recipes, query) {
    const container = document.getElementById("recipeList");
    container.innerHTML = "";
    recipes.forEach(item => {
      const div = document.createElement("div");
      div.className = "card recipe";
      const imageUrl = `https://source.unsplash.com/400x300/?food,${query}`;
      div.innerHTML = `<div>${item}</div><img src="${imageUrl}" class="recipe-img">
      <button onclick="speakRecipe(\`${item}\`)" style="margin-top:5px;">🔊 Listen</button>`;
      container.appendChild(div);
    });
  }

  function speakRecipe(text) {
    const utterance = new SpeechSynthesisUtterance(text);
    speechSynthesis.speak(utterance);
  }

  async function generateMealPlan() {
    const prompt = `Generate a 7-day meal plan with breakfast, lunch, and dinner.`;
    const text = await callGemini(prompt);
    const plan = text.split("\n").filter(l => l.trim() !== "");
    displayList(plan, "mealPlan", "card meal-plan");
  }

  function downloadMealPlanPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const items = Array.from(document.querySelectorAll("#mealPlan .card"))
      .map(div => div.innerText.trim());
    doc.setFontSize(16);
    doc.text("Weekly Meal Plan", 10, 10);
    items.forEach((item, i) => doc.text(`${i + 1}. ${item}`, 10, 20 + i * 10));
    doc.save("MealPlan.pdf");
  }

  async function generateShoppingList() {
    const prompt = `Generate a shopping list for a simple weekly vegetarian meal plan.`;
    const text = await callGemini(prompt);
    const items = text.split("\n").map(l => l.replace("-", "").trim()).filter(l => l);
    displayShoppingList(items);
  }

  function displayList(items, elementId, className) {
    const container = document.getElementById(elementId);
    container.innerHTML = "";
    items.forEach(item => {
      const div = document.createElement("div");
      div.className = className;
      div.innerText = item;
      container.appendChild(div);
    });
  }

  function displayShoppingList(items) {
    const container = document.getElementById("shoppingList");
    container.innerHTML = "";
    items.forEach(item => {
      const div = document.createElement("div");
      div.className = "shopping-item";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      const span = document.createElement("span");
      span.innerText = item;
      div.appendChild(checkbox);
      div.appendChild(span);
      container.appendChild(div);
    });
  }

  function downloadPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const items = Array.from(document.querySelectorAll("#shoppingList .shopping-item"))
      .filter(div => div.querySelector("input").checked)
      .map(div => div.querySelector("span").innerText);
    if (items.length === 0) {
      alert("Please check at least one item!");
      return;
    }
    doc.setFontSize(16);
    doc.text("Shopping List", 10, 10);
    items.forEach((item, i) => doc.text(`${i + 1}. ${item}`, 10, 20 + i * 10));
    doc.save("ShoppingList.pdf");
  }

  function saveShoppingList() {
    const listName = document.getElementById("listName").value.trim();
    if (!listName) { alert("Enter a name for the list!"); return; }
    const items = Array.from(document.querySelectorAll("#shoppingList .shopping-item span"))
      .map(span => span.innerText);
    localStorage.setItem(`shopping_${listName}`, JSON.stringify(items));
    alert("List saved successfully!");
    loadShoppingLists();
  }

  function loadShoppingLists() {
    const container = document.getElementById("savedLists");
    container.innerHTML = "";
    Object.keys(localStorage)
      .filter(key => key.startsWith("shopping_"))
      .forEach(key => {
        const div = document.createElement("div");
        div.className = "card";
        const listName = key.replace("shopping_", "");
        div.innerHTML = `<strong>${listName}</strong>
          <button onclick="loadList(\"${key}\")">Load</button>
          <button onclick="deleteList(\"${key}\")">Delete</button>`;
        container.appendChild(div);
      });
  }

  function loadList(key) {
    const items = JSON.parse(localStorage.getItem(key));
    displayShoppingList(items);
  }

  function deleteList(key) {
    localStorage.removeItem(key);
    loadShoppingLists();
  }

  function startVoiceSearch() {
    const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    recognition.lang = "en-US";
    recognition.start();
    recognition.onresult = function(event) {
      const transcript = event.results[0][0].transcript;
      document.getElementById("searchInput").value = transcript;
      searchRecipes();
    };
  }

  function toggleDarkMode() {
    document.body.classList.toggle("dark");
  }