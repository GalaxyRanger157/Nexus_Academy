const menuButton = document.querySelector(".menu-button");
const nav = document.querySelector(".nav");

if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });
}

const showcase = document.querySelector("#community-programs");
if (showcase && window.Nexus) {
  const programs = Nexus.programs();
  document.querySelector("#empty-programs").hidden = programs.length > 0;
  programs.forEach((program) => {
    const card = document.createElement("article");
    card.className = "community-card";
    const title = document.createElement("h3");
    title.textContent = program.title;
    const description = document.createElement("p");
    description.textContent = program.description || `${program.type === "webpage" ? "Webpage" : "JavaScript program"} by ${program.authorName}`;
    const info = document.createElement("div");
    info.className = "community-card-info";
    const author = document.createElement("span");
    author.textContent = `by ${program.authorName}`;
    const votes = document.createElement("span");
    votes.textContent = `▲ ${program.votes.length}`;
    const link = document.createElement("a");
    link.href = `program.html?id=${encodeURIComponent(program.id)}`;
    link.setAttribute("aria-label", `View ${program.title}`);
    link.append(title, description);
    info.append(author, votes);
    card.append(link, info);
    showcase.append(card);
  });
}
