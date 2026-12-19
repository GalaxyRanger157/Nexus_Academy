const startPanel = document.querySelector("#editor-start");
const workspace = document.querySelector("#editor-workspace");
const params = new URLSearchParams(location.search);
const storedProgram = params.get("id") ? Nexus.program(params.get("id")) : null;
let projectType = storedProgram?.type || params.get("type");
let programId = storedProgram?.id || null;

const titleField = document.querySelector("#project-title");
const descriptionField = document.querySelector("#project-description");
const htmlField = document.querySelector("#html-code");
const cssField = document.querySelector("#css-code");
const jsField = document.querySelector("#js-code");
const frame = document.querySelector("#preview");
const codePanes = document.querySelectorAll(".code-pane");
const kind = document.querySelector("#editor-kind");
const outputHeading = document.querySelector("#output-heading");

document.querySelectorAll(".project-type-card").forEach((button) => {
  button.addEventListener("click", () => openWorkspace(button.dataset.type));
});

function openWorkspace(type) {
  if (!["webpage", "program"].includes(type)) return;
  projectType = type;
  startPanel.hidden = true;
  workspace.hidden = false;
  document.querySelectorAll(".webpage-pane").forEach((pane) => { pane.hidden = type !== "webpage"; });
  document.querySelectorAll(".script-pane").forEach((pane) => { pane.hidden = type === "webpage"; });
  workspace.classList.toggle("program-mode", type === "program");
  kind.textContent = type === "webpage" ? "WEBPAGE" : "JAVASCRIPT";
  outputHeading.textContent = type === "webpage" ? "Live webpage" : "Program output";
  if (storedProgram) {
    titleField.value = storedProgram.title;
    descriptionField.value = storedProgram.description;
    htmlField.value = storedProgram.html;
    cssField.value = storedProgram.css;
    jsField.value = storedProgram.js;
  }
  runProject();
}

function cspHeader() {
  return '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' \'unsafe-eval\'; style-src \'unsafe-inline\'; img-src data:; font-src data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">';
}

function runProject() {
  if (projectType === "webpage") {
    const styles = cssField.value.replace(/<\/style/gi, "<\\/style");
    const script = jsField.value.replace(/<\/script/gi, "<\\/script");
    frame.srcdoc = `<!doctype html><html><head>${cspHeader()}<style>${styles}</style></head><body>${htmlField.value}<script>${script}<\/script></body></html>`;
    return;
  }

  const code = JSON.stringify(jsField.value).replace(/</g, "\\u003c");
  frame.srcdoc = `<!doctype html><html><head>${cspHeader()}<style>body{margin:0;padding:16px;background:#202724;color:#dbe5df;font:13px/1.7 monospace}pre{white-space:pre-wrap;overflow-wrap:anywhere}</style></head><body><pre id="output">Click Run to execute your program.</pre><script>
    const output = document.querySelector("#output");
    const lines = [];
    const safeText = (value) => {
      try { return typeof value === "string" ? value : JSON.stringify(value); } catch { return String(value); }
    };
    const sandboxConsole = { log: (...args) => lines.push(args.map(safeText).join(" ")), warn: (...args) => lines.push(args.map(safeText).join(" ")), error: (...args) => lines.push(args.map(safeText).join(" ")) };
    try { new Function("console", ${code})(sandboxConsole); }
    catch (error) { lines.push(error.name + ": " + error.message); }
    output.textContent = lines.join("\\n") || "Program finished with no output.";
  <\/script></body></html>`;
}

document.querySelector("#run-project").addEventListener("click", runProject);
[htmlField, cssField, jsField].forEach((field) => field.addEventListener("input", () => {
  if (projectType === "webpage") runProject();
}));

document.querySelector("#save-project").addEventListener("click", () => {
  if (!Nexus.currentAccount()) {
    sessionStorage.setItem("nexusAcademy.editorDraft", JSON.stringify({
      type: projectType,
      title: titleField.value,
      description: descriptionField.value,
      html: htmlField.value,
      css: cssField.value,
      js: jsField.value
    }));
    location.href = "account.html?return=editor";
    return;
  }
  try {
    const saved = Nexus.saveProgram({
      id: programId,
      type: projectType,
      title: titleField.value,
      description: descriptionField.value,
      html: htmlField.value,
      css: cssField.value,
      js: jsField.value
    });
    location.href = `program.html?id=${encodeURIComponent(saved.id)}`;
  } catch (error) {
    alert(error.message);
  }
});

if (projectType === "webpage" || projectType === "program") {
  const draft = sessionStorage.getItem("nexusAcademy.editorDraft");
  if (draft && !storedProgram) {
    const values = JSON.parse(draft);
    if (values.type === projectType) {
      titleField.value = values.title;
      descriptionField.value = values.description;
      htmlField.value = values.html;
      cssField.value = values.css;
      jsField.value = values.js;
      sessionStorage.removeItem("nexusAcademy.editorDraft");
    }
  }
  openWorkspace(projectType);
}
