// ========== 1. SEARCH + CATEGORY FILTER (home page) ==========
const cats = document.querySelectorAll(".cat");
const cards = document.querySelectorAll(".recipe");
const search = document.getElementById("search");
const empty = document.getElementById("empty");
let activeCat = "all";

function filterRecipes() {
  const text = search.value.trim().toLowerCase();
  let visible = 0;

  cards.forEach(function (card) {
    const inCat = activeCat === "all" || card.dataset.cat.split(" ").includes(activeCat);
    const inText = card.dataset.name.includes(text);
    card.hidden = !(inCat && inText);
    if (!card.hidden) visible++;
  });

  empty.hidden = visible > 0;   // koi recipe na mile to message dikhao
}

cats.forEach(function (btn) {
  btn.addEventListener("click", function () {
    cats.forEach(function (c) { c.classList.remove("active"); });
    btn.classList.add("active");
    activeCat = btn.dataset.cat;
    filterRecipes();
  });
});
search.addEventListener("input", filterRecipes);

// ========== 2. FAVOURITE BUTTON (☆ / ★) ==========
document.querySelectorAll(".fav").forEach(function (btn) {
  btn.addEventListener("click", function () {
    const on = btn.classList.toggle("on");
    btn.textContent = on ? "★" : "☆";
  });
});

// ========== 3. SHARE & SAVE (detail page) ==========
const toast = document.getElementById("toast");
const saveBtn = document.getElementById("saveBtn");
const shareBtn = document.getElementById("shareBtn");

function say(msg) {
  toast.textContent = msg;
  setTimeout(function () { toast.textContent = ""; }, 2500);
}

saveBtn.addEventListener("click", function () {
  const saved = saveBtn.classList.toggle("saved");
  saveBtn.textContent = saved ? "Saved ✓" : "Save Recipe";
  say(saved ? "Recipe saved." : "Recipe removed from saved.");
});

shareBtn.addEventListener("click", async function () {
  const data = { title: "Delicious Paneer Recipe", url: location.href };
  try {
    if (navigator.share) await navigator.share(data);          // phone par share menu
    else { await navigator.clipboard.writeText(location.href); say("Link copied."); }
  } catch (err) {
    say("Could not share. Copy the link from the address bar.");
  }
});

// ========== 4. INGREDIENT TICK (click karke cut/mark karo) ==========
document.querySelectorAll(".ing").forEach(function (ing) {
  ing.addEventListener("click", function () {
    ing.style.opacity = ing.style.opacity === "0.45" ? "1" : "0.45";
  });
});