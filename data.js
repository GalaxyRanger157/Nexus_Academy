(() => {
  const keys = {
    accounts: "nexusAcademy.accounts",
    current: "nexusAcademy.currentAccount",
    programs: "nexusAcademy.programs"
  };

  const read = (key, fallback) => {
    const value = localStorage.getItem(key);
    if (!value) return fallback;
    try {
      return JSON.parse(value);
    } catch (error) {
      console.error(`Could not read saved Nexus Academy data for ${key}.`, error);
      return fallback;
    }
  };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const makeId = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  window.Nexus = {
    courseCatalog: [
      { id: "javascript-essentials", title: "JavaScript Essentials", subject: "JavaScript", description: "Start programming with variables, functions, and interactive exercises.", href: "courses/javascript.html", lessons: 18, available: true, icon: "JS", iconClass: "js-icon" },
      { id: "javascript-dom", title: "JavaScript and the DOM", subject: "JavaScript", description: "Learn how JavaScript can respond to people and update a webpage.", href: "", lessons: 12, available: false, icon: "JS", iconClass: "js-icon" },
      { id: "html-foundations", title: "HTML Foundations", subject: "HTML + CSS", description: "Build webpage structure with semantic, accessible HTML.", href: "courses/html.html", lessons: 12, available: true, icon: "</>", iconClass: "html-icon" },
      { id: "css-foundations", title: "CSS Foundations", subject: "HTML + CSS", description: "Style your pages with color, typography, and layout.", href: "", lessons: 15, available: false, icon: "#", iconClass: "css-icon" }
    ],
    accounts: () => read(keys.accounts, []),
    currentAccountId: () => localStorage.getItem(keys.current),
    currentAccount() {
      return this.accounts().find((account) => account.id === this.currentAccountId()) || null;
    },
    createAccount({ displayName, bio, avatar }) {
      const name = displayName.trim();
      if (!name) throw new Error("Please enter a display name.");
      const accounts = this.accounts();
      const account = {
        id: makeId(),
        displayName: name,
        bio: bio.trim(),
        avatar,
        createdAt: new Date().toISOString(),
        courses: [],
        completedLessons: []
      };
      accounts.push(account);
      write(keys.accounts, accounts);
      localStorage.setItem(keys.current, account.id);
      return account;
    },
    updateAccount(updates) {
      const id = this.currentAccountId();
      if (!id) throw new Error("Create or choose a profile before editing it.");
      const accounts = this.accounts();
      const index = accounts.findIndex((account) => account.id === id);
      if (index < 0) throw new Error("The selected profile could not be found.");
      accounts[index] = { ...accounts[index], ...updates };
      write(keys.accounts, accounts);
      write(keys.programs, this.programs().map((program) => program.authorId === id
        ? { ...program, authorName: accounts[index].displayName }
        : program));
      return accounts[index];
    },
    useAccount(id) {
      if (!this.accounts().some((account) => account.id === id)) throw new Error("That profile could not be found.");
      localStorage.setItem(keys.current, id);
    },
    startCourse(courseId) {
      const account = this.currentAccount();
      if (!account) return false;
      const courses = account.courses || [];
      if (!courses.includes(courseId)) this.updateAccount({ courses: [...courses, courseId] });
      return true;
    },
    completeLesson(courseId, lessonId) {
      const account = this.currentAccount();
      if (!account) return false;
      const courses = account.courses || [];
      const completedLessons = account.completedLessons || [];
      const lessonKey = `${courseId}:${lessonId}`;
      this.updateAccount({
        courses: courses.includes(courseId) ? courses : [...courses, courseId],
        completedLessons: completedLessons.includes(lessonKey) ? completedLessons : [...completedLessons, lessonKey]
      });
      return true;
    },
    profileStats(accountId = this.currentAccountId()) {
      if (!accountId) return { votesReceived: 0, votesGiven: 0, lessonsCompleted: 0, programCount: 0 };
      const programs = this.programs();
      const ownedPrograms = programs.filter((program) => program.authorId === accountId);
      const account = this.accounts().find((item) => item.id === accountId);
      return {
        votesReceived: ownedPrograms.reduce((total, program) => total + program.votes.length, 0),
        votesGiven: programs.filter((program) => program.votes.includes(accountId)).length,
        lessonsCompleted: account?.completedLessons?.length || 0,
        programCount: ownedPrograms.length
      };
    },
    deleteCurrentAccount() {
      const id = this.currentAccountId();
      if (!id) return;
      write(keys.accounts, this.accounts().filter((account) => account.id !== id));
      const programs = this.programs()
        .filter((program) => program.authorId !== id)
        .map((program) => ({
          ...program,
          votes: program.votes.filter((voter) => voter !== id),
          comments: program.comments.filter((comment) => comment.authorId !== id)
        }));
      write(keys.programs, programs);
      localStorage.removeItem(keys.current);
    },
    programs: () => read(keys.programs, []),
    program(id) {
      return this.programs().find((program) => program.id === id) || null;
    },
    saveProgram(input) {
      const author = this.currentAccount();
      if (!author) throw new Error("Create a learner profile before saving a program.");
      const programs = this.programs();
      const existing = input.id ? programs.find((program) => program.id === input.id) : null;
      if (existing && existing.authorId !== author.id) throw new Error("You can only edit your own programs.");
      const saved = {
        id: existing?.id || makeId(),
        type: input.type,
        title: input.title.trim() || "Untitled project",
        description: input.description.trim(),
        html: input.html,
        css: input.css,
        js: input.js,
        authorId: author.id,
        authorName: author.displayName,
        createdAt: existing?.createdAt || new Date().toISOString(),
        votes: existing?.votes || [],
        comments: existing?.comments || []
      };
      const index = programs.findIndex((program) => program.id === saved.id);
      if (index < 0) programs.unshift(saved);
      else programs[index] = saved;
      write(keys.programs, programs);
      return saved;
    },
    deleteProgram(id) {
      const author = this.currentAccount();
      const program = this.program(id);
      if (!author || !program || program.authorId !== author.id) throw new Error("You can only delete your own programs.");
      write(keys.programs, this.programs().filter((item) => item.id !== id));
    },
    vote(id) {
      const program = this.program(id);
      if (!program) throw new Error("This program could not be found.");
      const voter = this.currentAccountId() || "guest";
      const hasVoted = program.votes.includes(voter);
      program.votes = hasVoted ? program.votes.filter((item) => item !== voter) : [...program.votes, voter];
      this.replaceProgram(program);
      return program;
    },
    comment(id, message) {
      const program = this.program(id);
      if (!program) throw new Error("This program could not be found.");
      const account = this.currentAccount();
      program.comments.push({
        id: makeId(),
        authorId: account?.id || null,
        authorName: account?.displayName || "Guest learner",
        avatar: account?.avatar || "👋",
        message: message.trim(),
        createdAt: new Date().toISOString()
      });
      this.replaceProgram(program);
      return program;
    },
    replaceProgram(program) {
      write(keys.programs, this.programs().map((item) => item.id === program.id ? program : item));
    }
  };
})();
