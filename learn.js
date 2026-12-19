function renderCourses(courses, container) {
  const account = Nexus.currentAccount();
  const inProgress = account?.courses || [];

  courses.forEach((course) => {
    const card = document.createElement("article");
    card.className = "course-card learn-course-card";
    const top = document.createElement("div");
    top.className = "course-top";
    const icon = document.createElement("span");
    icon.className = `course-icon ${course.iconClass}`;
    icon.textContent = course.icon;
    const level = document.createElement("span");
    level.className = "level";
    level.textContent = course.available ? "Beginner" : "Coming soon";
    top.append(icon, level);

    const title = document.createElement("h3");
    title.textContent = course.title;
    const description = document.createElement("p");
    description.textContent = course.description;
    const meta = document.createElement("div");
    meta.className = "course-meta";
    meta.textContent = `${course.lessons} lessons`;

    const action = document.createElement(course.available ? "a" : "span");
    action.className = "card-link";
    if (course.available) {
      action.href = course.href;
      action.textContent = inProgress.includes(course.id) ? "Continue course →" : "Start course →";
      action.addEventListener("click", () => Nexus.startCourse(course.id));
    } else {
      action.textContent = "Course in progress";
    }

    card.append(top, title, description, meta, action);
    container.append(card);
  });
}

renderCourses(Nexus.courseCatalog.filter((course) => course.subject === "JavaScript"), document.querySelector("#javascript-courses"));
renderCourses(Nexus.courseCatalog.filter((course) => course.subject === "HTML + CSS"), document.querySelector("#web-courses"));
