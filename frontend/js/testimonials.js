let reviews = [];
const reviewCardsContainer = document.querySelector("#review-cards");
const dotsContainer = document.querySelector("#review-dots");
const prevReviewButton = document.querySelector("#prev-review");
const nextReviewButton = document.querySelector("#next-review");
let pairIndex = 0;

function makeStars(rating) {
  const count = Math.max(1, Math.min(5, Number(rating) || 5));
  return "★".repeat(count);
}

function buildReviewCard(review) {
  const card = document.createElement("div");
  card.className = "review-card";

  const top = document.createElement("div");
  top.className = "review-top";

  const avatar = document.createElement("img");
  avatar.className = "avatar";
  avatar.src = review.avatar || "images/avatar-1.jpg";
  avatar.alt = review.name;

  const metaWrap = document.createElement("div");

  const nameEl = document.createElement("h3");
  nameEl.className = "reviewer-name";
  nameEl.textContent = review.name;

  const metaEl = document.createElement("p");
  metaEl.className = "reviewer-meta";
  metaEl.textContent = review.meta || "Local Guide · 27 reviews";

  const starsEl = document.createElement("p");
  starsEl.className = "stars";
  starsEl.textContent = makeStars(review.rating);

  const dateSpan = document.createElement("span");
  dateSpan.textContent = review.dateLabel || "6 months ago";
  starsEl.appendChild(dateSpan);

  metaWrap.appendChild(nameEl);
  metaWrap.appendChild(metaEl);
  metaWrap.appendChild(starsEl);

  top.appendChild(avatar);
  top.appendChild(metaWrap);

  const badge = document.createElement("span");
  badge.className = "google-g";
  badge.textContent = "G";

  const textEl = document.createElement("p");
  textEl.className = "review-text";
  textEl.textContent = review.text;

  card.appendChild(top);
  card.appendChild(badge);
  card.appendChild(textEl);

  return card;
}

function totalPairs() {
  return Math.max(1, Math.ceil(reviews.length / 2));
}

function showReviews() {
  if (!reviewCardsContainer || reviews.length === 0) {
    return;
  }

  reviewCardsContainer.innerHTML = "";
  const start = pairIndex * 2;
  const slice = reviews.slice(start, start + 2);

  slice.forEach(function (review) {
    reviewCardsContainer.appendChild(buildReviewCard(review));
  });

  if (dotsContainer) {
    dotsContainer.innerHTML = "";
    const count = totalPairs();
    for (let i = 0; i < count; i++) {
      const dot = document.createElement("span");
      dot.className = i === pairIndex ? "dot active" : "dot";
      dot.addEventListener("click", function () {
        pairIndex = i;
        showReviews();
      });
      dotsContainer.appendChild(dot);
    }
  }
}

async function loadReviews() {
  if (!reviewCardsContainer) {
    return;
  }

  try {
    reviews = await apiRequest("/reviews");
    pairIndex = reviews.length >= 6 ? 2 : 0;
    showReviews();
  } catch (err) {
    reviewCardsContainer.innerHTML = '<p class="review-text">Could not load customer reviews right now.</p>';
  }
}

if (prevReviewButton) {
  prevReviewButton.addEventListener("click", function () {
    pairIndex = pairIndex - 1;
    if (pairIndex < 0) {
      pairIndex = totalPairs() - 1;
    }
    showReviews();
  });
}

if (nextReviewButton) {
  nextReviewButton.addEventListener("click", function () {
    pairIndex = pairIndex + 1;
    if (pairIndex >= totalPairs()) {
      pairIndex = 0;
    }
    showReviews();
  });
}

loadReviews();

const branches = [
  { name: "Smouha", image: "images/branch-smouha.jpg" },
  { name: "Sidi Gaber", image: "images/branch-sidi-gaber.jpg" },
  { name: "Miami", image: "images/branch-miami.jpg" },
];

const branchName = document.querySelector("#branch-name");
const branchMain = document.querySelector("#branch-main");
const branchLeft = document.querySelector("#branch-left");
const branchRight = document.querySelector("#branch-right");
const branchLeftImg = document.querySelector("#branch-left-img");
const branchRightImg = document.querySelector("#branch-right-img");
let branchIndex = 0;

function showBranch() {
  const previousIndex = (branchIndex + 2) % 3;
  const nextIndex = (branchIndex + 1) % 3;

  branchName.textContent = branches[branchIndex].name;
  branchMain.src = branches[branchIndex].image;
  branchMain.alt = branches[branchIndex].name + " branch";
  branchLeftImg.src = branches[previousIndex].image;
  branchLeftImg.alt = branches[previousIndex].name + " branch";
  branchRightImg.src = branches[nextIndex].image;
  branchRightImg.alt = branches[nextIndex].name + " branch";
}

if (branchLeft && branchRight) {
  branchLeft.addEventListener("click", function () {
    branchIndex = (branchIndex + 2) % 3;
    showBranch();
  });

  branchRight.addEventListener("click", function () {
    branchIndex = (branchIndex + 1) % 3;
    showBranch();
  });
}
