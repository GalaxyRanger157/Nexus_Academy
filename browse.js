const browseGrid = document.querySelector("#browse-programs");
const sortSelect = document.querySelector("#sort-programs");
const browseEmpty = document.querySelector("#browse-empty");
const browseCount = document.querySelector("#browse-count");

function renderBrowse() {
  const sortBy = sortSelect.value;
  const programs = Nexus.programs().slice();
  programs.sort((a, b) => {
    const aTime = Date.parse(a.createdAt) || 0;
    const bTime = Date.parse(b.createdAt) || 0;
    if (sortBy === "hot") return b.votes.length - a.votes.length || bTime - aTime;
    if (sortBy === "top") return b.votes.length - a.votes.length || aTime - bTime;
    if (sortBy === "oldest") return aTime - bTime;
    return bTime - aTime;
  });

  browseGrid.replaceChildren();
  browseEmpty.hidden = programs.length > 0;
  browseCount.textContent = `${programs.length} ${programs.length === 1 ? "project" : "projects"}`;

  programs.forEach((program) => {
    const card = document.createElement("article");
    card.className = "community-card browse-card";
    const link = document.createElement("a");
    link.href = `program.html?id=${encodeURIComponent(program.id)}`;
    const type = document.createElement("span");
    type.className = `program-type ${program.type === "webpage" ? "type-webpage" : "type-program"}`;
    type.textContent = program.type === "webpage" ? "WEBPAGE" : "JAVASCRIPT";
    const title = document.createElement("h3");
    title.textContent = program.title;
    const description = document.createElement("p");
    description.textContent = program.description || "A project shared by a Nexus Academy learner.";
    link.append(type, title, description);

    const details = document.createElement("div");
    details.className = "browse-card-info";
    const author = document.createElement("a");
    author.className = "browse-author";
    author.href = program.authorId === Nexus.currentAccountId() ? "profile.html" : "#";
    author.textContent = `by ${program.authorName}`;
    if (!Nexus.accounts().some((account) => account.id === program.authorId)) author.removeAttribute("href");
    const date = document.createElement("time");
    date.dateTime = program.createdAt;
    date.textContent = new Date(program.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
    const vote = document.createElement("span");
    vote.className = "browse-votes";
    vote.textContent = `▲ ${program.votes.length}`;
    details.append(author, date, vote);
    card.append(link, details);
    browseGrid.append(card);
  });
}

sortSelect.addEventListener("change", renderBrowse);
renderBrowse();
