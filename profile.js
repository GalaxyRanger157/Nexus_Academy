const profileHeader = document.querySelector("#profile-header");
const profilePrograms = document.querySelector("#profile-programs");
const profileForm = document.querySelector("#profile-form");
const currentAccount = Nexus.currentAccount();

if (!currentAccount) {
  profileHeader.innerHTML = '<div><h1>Your learner profile</h1><p>Create a local profile to personalize this page and showcase your programs.</p><a class="button" href="account.html">Create profile →</a></div>';
  profileForm.hidden = true;
} else {
  const avatar = document.createElement("div");
  avatar.className = "profile-avatar profile-avatar-emoji";
  avatar.textContent = currentAccount.avatar;
  const identity = document.createElement("div");
  identity.className = "profile-identity";
  const name = document.createElement("h1");
  name.textContent = currentAccount.displayName;
  const bio = document.createElement("p");
  bio.textContent = currentAccount.bio || "Learning to build on the web.";
  const meta = document.createElement("small");
  meta.textContent = `Learner since ${new Date(currentAccount.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" })}`;
  identity.append(name, bio, meta);
  profileHeader.append(avatar, identity);

  profileForm.elements.displayName.value = currentAccount.displayName;
  profileForm.elements.bio.value = currentAccount.bio;
  profileForm.elements.avatar.value = currentAccount.avatar;

  profileForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const updated = Nexus.updateAccount({
      displayName: profileForm.elements.displayName.value,
      bio: profileForm.elements.bio.value,
      avatar: profileForm.elements.avatar.value
    });
    name.textContent = updated.displayName;
    bio.textContent = updated.bio || "Learning to build on the web.";
    avatar.textContent = updated.avatar;
    profileForm.querySelector(".form-message").textContent = "Profile saved in this browser.";
  });
}

const ownedPrograms = currentAccount
  ? Nexus.programs().filter((program) => program.authorId === currentAccount.id)
  : [];
document.querySelector("#empty-profile-programs").hidden = ownedPrograms.length > 0;
ownedPrograms.forEach((program) => {
  const card = document.createElement("article");
  card.className = "community-card";
  const link = document.createElement("a");
  link.href = `program.html?id=${encodeURIComponent(program.id)}`;
  const title = document.createElement("h3");
  title.textContent = program.title;
  const description = document.createElement("p");
  description.textContent = program.description || (program.type === "webpage" ? "Webpage" : "JavaScript program");
  link.append(title, description);
  const footer = document.createElement("div");
  footer.className = "community-card-info";
  footer.textContent = `${program.type === "webpage" ? "Webpage" : "JavaScript"} · ▲ ${program.votes.length} votes`;
  card.append(link, footer);
  profilePrograms.append(card);
});
