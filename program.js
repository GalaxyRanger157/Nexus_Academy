const programIdFromUrl = new URLSearchParams(location.search).get("id");
const program = Nexus.program(programIdFromUrl);
const detail = document.querySelector("#program-detail");
const commentsList = document.querySelector("#program-comments");
const commentForm = document.querySelector("#comment-form");

if (!program) {
  detail.innerHTML = '<div class="eyebrow"><span></span> Program unavailable</div><h1>This program could not be found.</h1><a class="button" href="index.html#showcase">Back to explore</a>';
} else {
  document.title = `${program.title} — Nexus Academy`;
  document.querySelector("#program-title").textContent = program.title;
  document.querySelector("#program-byline").textContent = `${program.type === "webpage" ? "Webpage" : "JavaScript program"} by ${program.authorName}`;
  document.querySelector("#program-description").textContent = program.description || "No description yet.";
  const preview = document.querySelector("#program-preview");
  const csp = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' \'unsafe-eval\'; style-src \'unsafe-inline\'; img-src data:; font-src data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">';

  if (program.type === "webpage") {
    const styles = program.css.replace(/<\/style/gi, "<\\/style");
    const script = program.js.replace(/<\/script/gi, "<\\/script");
    preview.srcdoc = `<!doctype html><html><head>${csp}<style>${styles}</style></head><body>${program.html}<script>${script}<\/script></body></html>`;
  } else {
    const code = JSON.stringify(program.js).replace(/</g, "\\u003c");
    preview.srcdoc = `<!doctype html><html><head>${csp}<style>body{margin:0;padding:16px;background:#202724;color:#dbe5df;font:13px/1.7 monospace}pre{white-space:pre-wrap;overflow-wrap:anywhere}</style></head><body><pre id="output"></pre><script>
      const output = document.querySelector("#output");
      const lines = [];
      const safeText = (value) => { try { return typeof value === "string" ? value : JSON.stringify(value); } catch { return String(value); } };
      const sandboxConsole = { log: (...args) => lines.push(args.map(safeText).join(" ")), warn: (...args) => lines.push(args.map(safeText).join(" ")), error: (...args) => lines.push(args.map(safeText).join(" ")) };
      try { new Function("console", ${code})(sandboxConsole); }
      catch (error) { lines.push(error.name + ": " + error.message); }
      output.textContent = lines.join("\\n") || "Program finished with no output.";
    <\/script></body></html>`;
  }

  function refreshVotes() {
    const voter = Nexus.currentAccountId() || "guest";
    const hasVoted = program.votes.includes(voter);
    const button = document.querySelector("#vote-program");
    button.classList.toggle("voted", hasVoted);
    document.querySelector("#vote-count").textContent = String(program.votes.length);
    button.setAttribute("aria-label", `${hasVoted ? "Remove vote" : "Vote for"} this program. ${program.votes.length} total votes.`);
  }

  function renderComments() {
    commentsList.replaceChildren();
    if (!program.comments.length) {
      const empty = document.createElement("p");
      empty.className = "account-note";
      empty.textContent = "No comments yet. Be the first to join the discussion.";
      commentsList.append(empty);
      return;
    }
    program.comments.slice().reverse().forEach((comment) => {
      const item = document.createElement("article");
      item.className = "comment-item";
      const avatar = document.createElement("span");
      avatar.className = "comment-avatar";
      avatar.textContent = comment.avatar;
      const body = document.createElement("div");
      const byline = document.createElement("strong");
      byline.textContent = comment.authorName;
      const time = document.createElement("time");
      time.dateTime = comment.createdAt;
      time.textContent = new Date(comment.createdAt).toLocaleString();
      const message = document.createElement("p");
      message.textContent = comment.message;
      body.append(byline, time, message);
      item.append(avatar, body);
      commentsList.append(item);
    });
  }

  const deleteButton = document.querySelector("#delete-program");
  const isOwner = Nexus.currentAccountId() === program.authorId;
  deleteButton.hidden = !isOwner;
  const editButton = document.querySelector("#edit-program");
  editButton.hidden = !isOwner;
  editButton.href = `editor.html?id=${encodeURIComponent(program.id)}`;
  deleteButton.addEventListener("click", () => {
    if (!confirm("Delete this program and its discussion?")) return;
    Nexus.deleteProgram(program.id);
    location.href = "profile.html";
  });

  document.querySelector("#vote-program").addEventListener("click", () => {
    program.votes = Nexus.vote(program.id).votes;
    refreshVotes();
  });

  commentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = document.querySelector("#comment-input");
    if (!input.value.trim()) return;
    try {
      program.comments = Nexus.comment(program.id, input.value).comments;
      input.value = "";
      renderComments();
    } catch (error) {
      document.querySelector("#discussion-hint").textContent = error.message;
    }
  });

  document.querySelector("#discussion-hint").textContent = Nexus.currentAccount()
    ? `Commenting as ${Nexus.currentAccount().displayName}.`
    : "You can comment as a guest, or create a local profile first.";
  refreshVotes();
  renderComments();
}
