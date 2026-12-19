const lessons = [
  {
    title: "Start with the basics",
    text: "Elements are the building blocks of a webpage. Begin with a heading, then add a paragraph to explain your idea.",
    code: "&lt;h1&gt;Hello, world!&lt;/h1&gt;<br><br>&lt;p&gt;This is my first webpage.&lt;/p&gt;"
  },
  {
    title: "Build the document structure",
    text: "A page needs a document type, head, and body. The head stores metadata while the body contains visible content.",
    code: "&lt;!doctype html&gt;<br>&lt;html&gt;<br>  &lt;head&gt;&lt;title&gt;My page&lt;/title&gt;&lt;/head&gt;<br>  &lt;body&gt;&lt;/body&gt;<br>&lt;/html&gt;"
  },
  {
    title: "Express ideas with text",
    text: "Use heading levels to create hierarchy and paragraphs for readable content. Semantics help both people and machines.",
    code: "&lt;h1&gt;Main title&lt;/h1&gt;<br>&lt;h2&gt;Section title&lt;/h2&gt;<br>&lt;p&gt;A clear paragraph.&lt;/p&gt;"
  }
];

const courseTitle = document.querySelector(".lesson-sidebar h2")?.textContent || "";
const isJavaScript = courseTitle.includes("JavaScript");
const courseId = isJavaScript ? "javascript-essentials" : "html-foundations";
let activeLesson = 0;
Nexus.startCourse(courseId);
const jsLessons = [
  { title: "Introduction to JavaScript", text: "JavaScript makes webpages interactive. It can respond to clicks, update content, store data, and communicate with services.", code: 'const name = "Learner";<br><br>console.log("Welcome, " + name);' },
  { title: "Variables", text: "Variables store values your program can reuse. Use const for values that should stay fixed and let for values that change.", code: 'const course = "JavaScript";<br>let progress = 0;<br>progress = 25;' },
  { title: "Functions", text: "Functions package reusable instructions. Call a function whenever you want to run that instruction group.", code: 'function greet(name) {<br>  return "Hello, " + name;<br>}<br><br>greet("Sam");' },
  { title: "Conditions", text: "Conditions let a program choose between different paths based on whether an expression is true or false.", code: 'const score = 80;<br><br>if (score >= 70) {<br>  console.log("Passed");<br>}' }
];

const title = document.querySelector("#lesson-title");
const text = document.querySelector("#lesson-text");
const code = document.querySelector("#lesson-code");
const buttons = document.querySelectorAll(".lesson-list button");
const next = document.querySelector("#next-lesson");

buttons.forEach((button) => {
  button.addEventListener("click", () => {
    buttons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    activeLesson = Number(button.dataset.lesson);
    const lesson = (isJavaScript ? jsLessons : lessons)[activeLesson] || (isJavaScript ? jsLessons[0] : lessons[0]);
    title.textContent = lesson.title;
    text.textContent = lesson.text;
    code.innerHTML = lesson.code;
  });
});

if (next) {
  next.addEventListener("click", (event) => {
    event.preventDefault();
    Nexus.completeLesson(courseId, activeLesson);
    next.textContent = "Completed ✓";
    next.style.background = "var(--green)";
  });
}
