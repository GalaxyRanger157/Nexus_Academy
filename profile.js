const profileHeader = document.querySelector("#profile-header");
const profilePrograms = document.querySelector("#profile-programs");
const profileCourses = document.querySelector("#profile-courses");
const profileForm = document.querySelector("#profile-form");
let currentAccount = Nexus.currentAccount();

function renderStats() {
  const statsContainer = document.querySelector("#profile-stats");
  statsContainer.replaceChildren();
  const stats = currentAccount
    ? Nexus.profileStats(currentAccount.id)
    : { votesReceived: 0, votesGiven: 0, lessonsCompleted: 0, programCount: 0 };
  const values = [
    ["Joined", currentAccount ? new Date(currentAccount.createdAt).toLocaleDateString(undefined, { month: "short", year: "numeric" }) : "—"],
    ["Votes received", stats.votesReceived],
    ["Votes given", stats.votesGiven],
    ["Lessons completed", stats.lessonsCompleted],
    ["Programs shared", stats.programCount]
  ];
  values.forEach(([label, value]) => {
    const row = document.createElement("div");
    row.className = "stat-row";
    const name = document.createElement("span");
    name.textContent = label;
    const amount = document.createElement("strong");
    amount.textContent = String(value);
    row.append(name, amount);
    statsContainer.append(row);
  });
}

function renderHeader() {
  profileHeader.replaceChildren();
  if (!currentAccount) {
    const content = document.createElement("div");
    const title = document.createElement("h1");
    title.textContent = "Your learner profile";
    const description = document.createElement("p");
    description.textContent = "Create a local profile to keep track of your courses and programs.";
    const link = document.createElement("a");
    link.className = "button";
    link.href = "account.html";
    link.textContent = "Create profile →";
    content.append(title, description, link);
    profileHeader.append(content);
    profileForm.closest(".profile-edit-panel").hidden = true;
    return;
  }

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
}

function renderCourses() {
  profileCourses.replaceChildren();
  const courseIds = currentAccount?.courses || [];
  const courses = Nexus.courseCatalog.filter((course) => courseIds.includes(course.id));
  document.querySelector("#empty-profile-courses").hidden = courses.length > 0;
  courses.forEach((course) => {
    const completed = (currentAccount.completedLessons || []).filter((lesson) => lesson.startsWith(`${course.id}:`)).length;
    const percent = Math.min(100, Math.round(completed / course.lessons * 100));
    const card = document.createElement("article");
    card.className = "course-card profile-course-card";
    const top = document.createElement("div");
    top.className = "course-top";
    const icon = document.createElement("span");
    icon.className = `course-icon ${course.iconClass}`;
    icon.textContent = course.icon;
    const level = document.createElement("span");
    level.className = "level";
    level.textContent = course.subject;
    top.append(icon, level);
    const title = document.createElement("h3");
    title.textContent = course.title;
    const row = document.createElement("div");
    row.className = "progress-row";
    const bar = document.createElement("div");
    bar.className = "progress";
    const fill = document.createElement("span");
    fill.style.width = `${percent}%`;
    bar.append(fill);
    const number = document.createElement("strong");
    number.textContent = `${percent}%`;
    row.append(bar, number);
    const link = document.createElement("a");
    link.className = "card-link";
    link.href = course.href || "learn.html";
    link.textContent = `${course.available ? "Continue course" : "Course details"} →`;
    card.append(top, title, row, link);
    profileCourses.append(card);
  });
}

function renderPrograms() {
  profilePrograms.replaceChildren();
  const programs = currentAccount
    ? Nexus.programs().filter((program) => program.authorId === currentAccount.id)
    : [];
  document.querySelector("#empty-profile-programs").hidden = programs.length > 0;
  programs.forEach((program) => {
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
}

profileForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!Nexus.currentAccount()) return;
  try {
    currentAccount = Nexus.updateAccount({
      displayName: profileForm.elements.displayName.value,
      bio: profileForm.elements.bio.value,
      avatar: profileForm.elements.avatar.value
    });
    document.querySelector(".form-message").textContent = "Profile saved in this browser.";
    renderHeader();
    renderStats();
  } catch (error) {
    document.querySelector(".form-message").textContent = error.message;
  }
});

renderHeader();
renderCourses();
renderPrograms();
renderStats();
