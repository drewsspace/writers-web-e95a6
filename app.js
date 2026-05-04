/* ============================================================
   The Writer's Web — App Controller (vanilla JS)
   ------------------------------------------------------------
   Client-side prototype. State is persisted to localStorage so
   the app behaves like a real multi-user system in a single
   browser. Auth, payments, and database are mocked — the
   priority here is the experience.
   ============================================================ */

(() => {
  "use strict";

  /* ------------------------------------------------------------
     Constants & seed data
     ------------------------------------------------------------ */
  const STORE_KEY = "writers-web/v1";

  const GENRES = [
    { id: "fiction",        name: "Fiction",            glyph: "✦", lede: "Stories of all kinds — anything that doesn't fit a tighter shelf." },
    { id: "scifi",          name: "Science Fiction",    glyph: "🪐", lede: "Aliens, futures, machines that think, planets that don't." },
    { id: "romcom",         name: "Romantic Comedy",    glyph: "♡", lede: "Meet-cutes, mishaps, and the slow burn of falling for someone." },
    { id: "adventure",      name: "Adventure",          glyph: "✥", lede: "Maps, mountains, and the people who can't sit still." },
    { id: "fantasy",        name: "Fantasy",            glyph: "✶", lede: "Magic, myth, and worlds with their own rules." },
    { id: "mystery",        name: "Mystery / Thriller", glyph: "❖", lede: "Loose threads, locked rooms, and reasons not to trust the narrator." },
    { id: "horror",         name: "Horror",             glyph: "❦", lede: "The thing in the corner. The wrong floorboard. The dark." },
    { id: "historical",     name: "Historical",         glyph: "✧", lede: "Stories rooted in real-feeling pasts." },
    { id: "ya",             name: "Young Adult",        glyph: "✿", lede: "Coming-of-age, first loves, finding your voice." },
    { id: "other",          name: "Other / Mixed",      glyph: "✺", lede: "The shelf for the unclassifiable." },
  ];

  // Seed posts (visible to every browser, including brand-new visitors).
  const SEED_POSTS = [
    {
      id: "seed-1",
      author: "starcrossed_quill",
      genreId: "scifi",
      question: "What obstacles should my alien face after crash-landing on Earth?",
      excerpt:
        "Eli woke up in a wheat field he had no name for. The sky was the wrong blue. He had three good arms and one bad one, and the bad one was bleeding the wrong color. Somewhere across the field, a dog was barking — but he didn't know that word yet, didn't know any of the words yet, and the only thing he understood for certain was that the planet under him hummed at the wrong frequency, and his ship — wherever it was — had stopped humming altogether.",
      createdAt: Date.now() - 1000 * 60 * 60 * 26, // 26h ago
    },
    {
      id: "seed-2",
      author: "midnight_reader",
      genreId: "romcom",
      question: "Does this opening land, or does it feel too cute?",
      excerpt:
        "Margot did not believe in meet-cutes. She believed in the 7:14 train, in the espresso machine that worked only on Wednesdays, and in her own ability to walk past the same man on Platform 3 every morning for nine months without once making eye contact. So when he finally, finally said hello — on a Tuesday, of all days, with the espresso machine broken and the train delayed and her hair doing something tragic — she said, with the calm of a woman who had rehearsed for nothing, \"Absolutely not.\"",
      createdAt: Date.now() - 1000 * 60 * 60 * 5, // 5h ago
    },
    {
      id: "seed-3",
      author: "north_compass",
      genreId: "adventure",
      question: "I'm stuck — what should be in the locked chest?",
      excerpt:
        "The chest was the size of a bread loaf and the color of nothing. It had no lock that I could see and no hinge that I could find. June set it on the moss between us and said, very quietly, \"I think it's been waiting.\" I asked her, waiting for what, and she didn't answer, because that was the kind of question June left for the chest to answer itself.",
      createdAt: Date.now() - 1000 * 60 * 90,
    },
    {
      id: "seed-4",
      author: "the_seventh_door",
      genreId: "fantasy",
      question: "Help me find a name for the order of mages — nothing too pompous.",
      excerpt:
        "They did not call themselves wizards. Wizards were a thing in storybooks and on stage at children's parties — old men with felt hats and unconvincing beards. What they were was something quieter. They mended things. They knew which way the river had run before it was a river. They could, if asked nicely and not too often, bring a kettle to boil from across the room.",
      createdAt: Date.now() - 1000 * 60 * 60 * 12,
    },
    {
      id: "seed-5",
      author: "quiet_quill",
      genreId: "fiction",
      question: "Is the voice working? Trying for plainspoken-but-warm.",
      excerpt:
        "My grandmother kept a coffee can full of buttons in the cabinet above the stove. She did not sew. She did not even particularly like buttons, as far as I know. But every shirt that ever wore out in our house, she clipped the buttons off before it went into the rag pile, and she dropped them into the coffee can with a small precise sound, like a coin into a wishing well, and she did this for sixty years.",
      createdAt: Date.now() - 1000 * 60 * 30,
    },
  ];

  const SEED_RESPONSES = [
    {
      id: "rseed-1",
      postId: "seed-1",
      author: "north_compass",
      body:
        "I love the wrong-frequency line. For obstacles: language is the obvious one, but I'd push past that. What if the bad arm starts healing wrong — like, audibly wrong — and he has to keep it hidden? Gives you a clock and a tension at the same time.",
      createdAt: Date.now() - 1000 * 60 * 60 * 22,
    },
    {
      id: "rseed-2",
      postId: "seed-1",
      author: "midnight_reader",
      body:
        "Counter-suggestion: don't make it survival. Make it social. The first person who finds him is a kid who thinks he's playing, and Eli — terrified — has to play along. The obstacle is having to be charming in a language he doesn't have.",
      createdAt: Date.now() - 1000 * 60 * 60 * 18,
    },
    {
      id: "rseed-3",
      postId: "seed-2",
      author: "the_seventh_door",
      body:
        "It lands. The 'absolutely not' is the whole thing — keep it. The only line I'd watch is 'doing something tragic' because every rom-com has had that hair joke. Maybe make it specific to her: tragic in the way only a woman who got up at 5:42 can be.",
      createdAt: Date.now() - 1000 * 60 * 60 * 4,
    },
  ];

  /* ------------------------------------------------------------
     Storage layer
     ------------------------------------------------------------ */
  const Store = {
    load() {
      try {
        const raw = localStorage.getItem(STORE_KEY);
        if (!raw) return null;
        return JSON.parse(raw);
      } catch (e) {
        console.warn("Store load failed:", e);
        return null;
      }
    },
    save(state) {
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(state));
      } catch (e) {
        console.warn("Store save failed:", e);
      }
    },
    init() {
      const existing = this.load();
      if (existing && existing.version === 1) {
        return existing;
      }
      const fresh = {
        version: 1,
        users: [], // { username, passwordHash (mock), createdAt }
        posts: [...SEED_POSTS],
        responses: [...SEED_RESPONSES],
        sessionUsername: null,
      };
      this.save(fresh);
      return fresh;
    },
    reset() {
      localStorage.removeItem(STORE_KEY);
      return this.init();
    },
  };

  let state = Store.init();
  const persist = () => Store.save(state);

  /* ------------------------------------------------------------
     Tiny utilities
     ------------------------------------------------------------ */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const escapeHtml = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const formatRelative = (ts) => {
    const diff = Date.now() - ts;
    const minute = 60 * 1000;
    const hour = 60 * minute;
    const day = 24 * hour;
    if (diff < minute) return "just now";
    if (diff < hour) return `${Math.floor(diff / minute)}m ago`;
    if (diff < day) return `${Math.floor(diff / hour)}h ago`;
    if (diff < 7 * day) return `${Math.floor(diff / day)}d ago`;
    return new Date(ts).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  };

  const genreById = (id) => GENRES.find((g) => g.id === id) || GENRES[GENRES.length - 1];

  // Mock password "hash" — clearly not secure, just so we don't store plaintext in localStorage in cleartext
  const mockHash = (s) => {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return `mh_${h.toString(36)}_${s.length}`;
  };

  /* ------------------------------------------------------------
     Username anonymity validation
     ------------------------------------------------------------ */
  const PROFANITY = ["fuck", "shit", "bitch", "cunt", "asshole", "dick", "piss"];

  function validateUsername(rawInput) {
    const u = String(rawInput || "").trim();
    if (!u) return { ok: false, reason: "Choose a username to write under." };
    if (u.length < 3) return { ok: false, reason: "Names need at least 3 characters." };
    if (u.length > 24) return { ok: false, reason: "Let's keep names under 24 characters." };
    if (!/^[A-Za-z0-9_.\-]+$/.test(u)) {
      return { ok: false, reason: "Letters, numbers, dots, dashes, and underscores only." };
    }
    if (/[@]/.test(u) || /\.(com|net|org|io|co|ai|dev|gov|edu)\b/i.test(u)) {
      return { ok: false, reason: "Looks like an email or URL — let's keep things anonymous." };
    }
    if (/\b\d{7,}\b/.test(u) || /(\d[\.\-]?){9,}/.test(u)) {
      return { ok: false, reason: "That looks like a phone number — try something less identifying." };
    }
    // Common first/last name patterns: two capitalized words, or first.last
    if (/^[A-Z][a-z]{2,}[._\- ]+[A-Z][a-z]{2,}$/.test(u)) {
      return { ok: false, reason: "That looks like a real name — pick something a bit more anonymous." };
    }
    const lower = u.toLowerCase();
    if (PROFANITY.some((bad) => lower.includes(bad))) {
      return { ok: false, reason: "Let's keep the names friendly — try another." };
    }
    if (state.users.some((user) => user.username.toLowerCase() === lower)) {
      return { ok: false, reason: "That name's already taken — try a variation." };
    }
    return { ok: true, value: u };
  }

  /* ------------------------------------------------------------
     Routing — show one screen at a time
     ------------------------------------------------------------ */
  const SCREENS = ["landing", "signup", "login", "welcome", "app"];

  function showScreen(name) {
    SCREENS.forEach((s) => {
      const el = document.querySelector(`[data-screen="${s}"]`);
      if (el) el.hidden = s !== name;
    });
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function showView(name) {
    $$(".view").forEach((v) => {
      v.hidden = v.dataset.view !== name;
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ------------------------------------------------------------
     Toast
     ------------------------------------------------------------ */
  let toastTimer;
  function toast(msg) {
    const el = $('[data-bind="toast"]');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add("toast--visible"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove("toast--visible");
      setTimeout(() => (el.hidden = true), 250);
    }, 2400);
  }

  /* ------------------------------------------------------------
     Renderers
     ------------------------------------------------------------ */
  function bindAll(selector, value) {
    $$(`[data-bind="${selector}"]`).forEach((el) => (el.textContent = value));
  }

  function renderCurrentUser() {
    const u = state.sessionUsername || "—";
    bindAll("current-username", u);
    bindAll("current-username-2", u);
    bindAll("current-username-3", u);

    const me = state.users.find((x) => x.username === state.sessionUsername);
    if (me) {
      bindAll("member-since", new Date(me.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" }));
      bindAll("my-post-count", state.posts.filter((p) => p.author === me.username).length);
      bindAll("my-response-count", state.responses.filter((r) => r.author === me.username).length);
    }
  }

  function renderGenreSelect() {
    const sel = $('[data-bind="genre-select"]');
    if (!sel) return;
    sel.innerHTML =
      '<option value="" disabled selected>Choose a shelf...</option>' +
      GENRES.map((g) => `<option value="${g.id}">${escapeHtml(g.name)}</option>`).join("");
  }

  function renderGenreGrid() {
    const grid = $('[data-bind="genre-grid"]');
    if (!grid) return;
    grid.innerHTML = GENRES.map((g) => {
      const count = state.posts.filter((p) => p.genreId === g.id).length;
      return `
        <button class="genre-card" data-action="open-genre" data-genre="${g.id}">
          <span class="genre-card__glyph" aria-hidden="true">${g.glyph}</span>
          <span class="genre-card__name">${escapeHtml(g.name)}</span>
          <span class="genre-card__count">${count} ${count === 1 ? "passage" : "passages"}</span>
        </button>`;
    }).join("");
  }

  function postCardHtml(post) {
    const g = genreById(post.genreId);
    const responseCount = state.responses.filter((r) => r.postId === post.id).length;
    return `
      <button class="post-card" data-action="open-post" data-post="${post.id}">
        <div class="post-card__top">
          <span class="genre-pill">${escapeHtml(g.name)}</span>
          <span class="post-card__author">${escapeHtml(post.author)}</span>
          <span class="post-card__time">· ${formatRelative(post.createdAt)}</span>
        </div>
        <h4 class="post-card__question">${escapeHtml(post.question)}</h4>
        <p class="post-card__excerpt">${escapeHtml(post.excerpt)}</p>
        <div class="post-card__bottom">
          <span class="post-card__responses">
            ${responseCount === 0 ? "no responses yet" : `${responseCount} response${responseCount === 1 ? "" : "s"}`}
          </span>
          <span>read &rarr;</span>
        </div>
      </button>`;
  }

  function renderHome() {
    renderGenreGrid();

    const recent = [...state.posts].sort((a, b) => b.createdAt - a.createdAt).slice(0, 4);
    const needsHelp = state.posts
      .filter((p) => state.responses.filter((r) => r.postId === p.id).length === 0)
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 3);

    const recentEl = $('[data-bind="recent-posts"]');
    const needEl = $('[data-bind="needs-help-posts"]');

    recentEl.innerHTML = recent.length
      ? recent.map(postCardHtml).join("")
      : `<div class="empty-state">No passages yet. Be the first to share.</div>`;

    needEl.innerHTML = needsHelp.length
      ? needsHelp.map(postCardHtml).join("")
      : `<div class="empty-state">Every passage has a response — beautifully done, room.</div>`;
  }

  let currentGenreId = null;
  function renderGenrePage(genreId) {
    currentGenreId = genreId;
    const g = genreById(genreId);
    bindAll("genre-eyebrow", g.name);
    bindAll("genre-title", `The ${g.name} shelf`);
    bindAll("genre-lede", g.lede);
    const posts = state.posts.filter((p) => p.genreId === genreId).sort((a, b) => b.createdAt - a.createdAt);
    const list = $('[data-bind="genre-posts"]');
    list.innerHTML = posts.length
      ? posts.map(postCardHtml).join("")
      : `<div class="empty-state">This shelf is empty for now. ${state.sessionUsername ? "Be the first to put something here." : ""}</div>`;
  }

  let currentPostId = null;
  let postCameFrom = "home"; // "home" or "genre"
  function renderPostDetail(postId) {
    currentPostId = postId;
    const post = state.posts.find((p) => p.id === postId);
    if (!post) return;
    const g = genreById(post.genreId);
    bindAll("post-genre", g.name);
    bindAll("post-question", post.question);
    bindAll("post-author", post.author);
    bindAll("post-time", formatRelative(post.createdAt));
    $('[data-bind="post-excerpt"]').textContent = post.excerpt;

    const responses = state.responses
      .filter((r) => r.postId === postId)
      .sort((a, b) => a.createdAt - b.createdAt);

    bindAll("response-count", `${responses.length} ${responses.length === 1 ? "response" : "responses"} so far`);
    const listEl = $('[data-bind="response-list"]');
    listEl.innerHTML = responses.length
      ? responses
          .map(
            (r) => `
            <article class="response-card">
              <p class="response-card__byline">
                <span class="byline-name">${escapeHtml(r.author)}</span>
                <span>· ${formatRelative(r.createdAt)}</span>
              </p>
              <p class="response-card__body">${escapeHtml(r.body)}</p>
            </article>`
          )
          .join("")
      : `<div class="empty-state">No responses yet — yours could be the first.</div>`;

    // Reset response form
    const form = $('[data-form="response"]');
    if (form) form.reset();
  }

  /* ------------------------------------------------------------
     Navigation helpers (used by data-action handlers)
     ------------------------------------------------------------ */
  function goHome() {
    if (!state.sessionUsername) return showScreen("landing");
    showScreen("app");
    showView("home");
    renderHome();
    renderCurrentUser();
  }
  function goCreate() {
    if (!state.sessionUsername) return showScreen("landing");
    showScreen("app");
    showView("create");
    renderGenreSelect();
    const f = $('[data-form="create-post"]');
    if (f) f.reset();
  }
  function goAccount() {
    if (!state.sessionUsername) return showScreen("landing");
    showScreen("app");
    showView("account");
    renderCurrentUser();
  }
  function openGenre(genreId) {
    showScreen("app");
    showView("genre");
    renderGenrePage(genreId);
    postCameFrom = "genre";
  }
  function openPost(postId, fromView) {
    showScreen("app");
    postCameFrom = fromView || "home";
    showView("post");
    renderPostDetail(postId);
    renderCurrentUser();
  }

  /* ------------------------------------------------------------
     Event delegation — data-action handlers
     ------------------------------------------------------------ */
  document.addEventListener("click", (e) => {
    const target = e.target.closest("[data-action]");
    if (!target) return;
    const action = target.dataset.action;

    switch (action) {
      case "go-signup":
        e.preventDefault();
        showScreen("signup");
        break;
      case "go-login":
        e.preventDefault();
        showScreen("login");
        break;
      case "back-to-landing":
        showScreen("landing");
        break;
      case "go-home":
        goHome();
        break;
      case "go-create":
        goCreate();
        break;
      case "go-account":
        goAccount();
        break;
      case "open-genre":
        openGenre(target.dataset.genre);
        break;
      case "open-post": {
        const fromView = $$(".view").find((v) => !v.hidden)?.dataset.view;
        openPost(target.dataset.post, fromView);
        break;
      }
      case "go-back-from-post":
        if (postCameFrom === "genre" && currentGenreId) openGenre(currentGenreId);
        else goHome();
        break;
      case "scroll-to-genres":
        document.getElementById("genres")?.scrollIntoView({ behavior: "smooth" });
        break;
      case "logout":
        state.sessionUsername = null;
        persist();
        showScreen("landing");
        toast("Logged out. Come back anytime.");
        break;
    }
  });

  /* ------------------------------------------------------------
     Form handlers
     ------------------------------------------------------------ */
  // Sign up
  $('[data-form="signup"]').addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const usernameInput = form.elements.username;
    const passwordInput = form.elements.password;
    const errEl = form.querySelector('[data-error="username"]');

    const result = validateUsername(usernameInput.value);
    if (!result.ok) {
      errEl.textContent = `Let's keep things anonymous — ${result.reason.toLowerCase()}`;
      errEl.hidden = false;
      usernameInput.focus();
      return;
    }
    errEl.hidden = true;

    if (passwordInput.value.length < 8) {
      toast("Password needs at least 8 characters.");
      passwordInput.focus();
      return;
    }

    // Mock $2 payment — just simulate a moment of processing
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = "Processing $2...";

    setTimeout(() => {
      const user = {
        username: result.value,
        passwordHash: mockHash(passwordInput.value),
        createdAt: Date.now(),
      };
      state.users.push(user);
      state.sessionUsername = user.username;
      persist();
      submitBtn.disabled = false;
      submitBtn.textContent = "Pay $2 & enter";
      showScreen("welcome");
      renderCurrentUser();
    }, 700);
  });

  // Live username feedback (clear error on type)
  const signupUsernameInput = document.querySelector('[data-form="signup"] input[name="username"]');
  signupUsernameInput?.addEventListener("input", () => {
    const errEl = document.querySelector('[data-error="username"]');
    if (errEl) errEl.hidden = true;
  });

  // Log in
  $('[data-form="login"]').addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const username = form.elements.username.value.trim();
    const password = form.elements.password.value;
    const errEl = form.querySelector('[data-error="login"]');

    const user = state.users.find((u) => u.username.toLowerCase() === username.toLowerCase());
    if (!user || user.passwordHash !== mockHash(password)) {
      errEl.textContent = "We don't recognize that combination. Try again.";
      errEl.hidden = false;
      return;
    }
    errEl.hidden = true;
    state.sessionUsername = user.username;
    persist();
    goHome();
    toast(`Welcome back, ${user.username}.`);
  });

  // Create post
  $('[data-form="create-post"]').addEventListener("submit", (e) => {
    e.preventDefault();
    if (!state.sessionUsername) return;
    const form = e.currentTarget;
    const genreId = form.elements.genre.value;
    const excerpt = form.elements.excerpt.value.trim();
    const question = form.elements.question.value.trim();

    if (!genreId || !excerpt || !question) return;

    const post = {
      id: `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      author: state.sessionUsername,
      genreId,
      question,
      excerpt,
      createdAt: Date.now(),
    };
    state.posts.unshift(post);
    persist();
    toast("Your passage is on the shelf.");
    openPost(post.id, "home");
  });

  // Submit response
  $('[data-form="response"]').addEventListener("submit", (e) => {
    e.preventDefault();
    if (!state.sessionUsername || !currentPostId) return;
    const form = e.currentTarget;
    const body = form.elements.body.value.trim();
    if (!body) return;

    const response = {
      id: `r_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      postId: currentPostId,
      author: state.sessionUsername,
      body,
      createdAt: Date.now(),
    };
    state.responses.push(response);
    persist();
    renderPostDetail(currentPostId);
    toast("Response sent. Thank you for showing up.");
  });

  /* ------------------------------------------------------------
     Boot
     ------------------------------------------------------------ */
  function boot() {
    if (state.sessionUsername) {
      goHome();
    } else {
      showScreen("landing");
    }
  }

  // Expose a minimal dev API for testing in the console
  window.__writersWeb = {
    state: () => state,
    reset: () => {
      state = Store.reset();
      showScreen("landing");
    },
  };

  boot();
})();
