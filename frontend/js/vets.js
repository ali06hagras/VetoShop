const vetList = document.querySelector("#vet-list");

function buildVetCard(vet) {
  const card = document.createElement("div");
  card.className = "vet-card";

  const img = document.createElement("img");
  img.src = vet.image || "images/vet-mona.jpg";
  img.alt = vet.name;

  const info = document.createElement("div");
  info.className = "vet-info";

  const heading = document.createElement("h3");
  heading.textContent = vet.name;

  const spec = document.createElement("p");
  spec.className = "vet-specialty";
  spec.textContent = vet.specialty;

  const list = document.createElement("ul");

  const expItem = document.createElement("li");
  expItem.textContent = vet.experience;

  const schedItem = document.createElement("li");
  schedItem.textContent = vet.schedule;

  list.appendChild(expItem);
  list.appendChild(schedItem);

  info.appendChild(heading);
  info.appendChild(spec);
  info.appendChild(list);

  card.appendChild(img);
  card.appendChild(info);
  return card;
}

async function loadVets() {
  if (!vetList) {
    return;
  }

  try {
    const vets = await apiRequest("/vets");
    vetList.innerHTML = "";
    vets.forEach(function (vet) {
      vetList.appendChild(buildVetCard(vet));
    });
  } catch (err) {
    vetList.innerHTML = "<p>Could not load vets list.</p>";
  }
}

loadVets();
