(() => {
  "use strict";
  const config = window.PORTFOLIO;
  const games = config.games;
  const params = new URLSearchParams(location.search);
  // A file:// page has no HTTP Referer. YouTube rejects its iframe with error 153.
  const canEmbedYouTube = ["http:", "https:"].includes(location.protocol) && location.origin !== "null";
  const supportedLanguages = ["en", "ru"];
  let storedLanguage = "";
  try { storedLanguage = localStorage.getItem("portfolio-showcase-language") || ""; } catch (_) {}
  let language = supportedLanguages.includes(params.get("lang")) ? params.get("lang") :
    supportedLanguages.includes(storedLanguage) ? storedLanguage : config.defaultLanguage;
  let platform = ["pc", "mobile"].includes(params.get("platform")) ? params.get("platform") : "all";
  const decodeHash = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch (_) { return ""; } };
  let selectedGame = games.find(game => game.id === decodeHash())?.id || config.defaultGame;
  let selectedMedia = {kind: "video", index: 0, loaded: false};
  let galleryIndex = 0;
  let galleryFocus = null;
  const text = {
    en: {
      skip:"Skip to games",navigation:"Main navigation",navGames:"Games",navContact:"Cooperation",
      eyebrow:"Independent games",pageTitle:"Games portfolio",filterLabel:"Filter games by platform",
      allPlatforms:"All",pc:"PC",mobile:"Mobile",chooseGame:"Choose a game",
      contactEyebrow:"For studios & publishers",contactTitle:"Let's work together.",
      contactDescription:"Open to game acquisition and publishing opportunities.",
      contactDetails:"Contact details",email:"Email",website:"Website",footerNote:"Independent worlds. New possibilities.",
      backGames:"Back to games",galleryTitle:"Screenshot gallery",close:"Close",previous:"Previous",next:"Next",
      video:"Video",shot:"Screen",play:"Play video",view:"View screenshot",enlarge:"Click to enlarge",
      more:"More about this game",itch:"View on itch.io",itchPending:"Link to follow",
      selected:"Selected game",emptyContact:"Contact to be added",youtube:"Open on YouTube",
      localVideoNote:"Local file preview: Play opens YouTube. To watch here, launch START-PORTFOLIO.cmd from the site folder.",
      meta:"Explore four independent games: Seals of Peril, Monstrosity Rush, Three Four Five and UpSpell. Gameplay, trailers and screenshots. Open to acquisition and publishing opportunities.",
      title:"Game Portfolio — Seals of Peril & More"
    },
    ru: {
      skip:"К играм",navigation:"Главная навигация",navGames:"Игры",navContact:"Сотрудничество",
      eyebrow:"Независимые игры",pageTitle:"Портфолио игр",filterLabel:"Выбор платформы",
      allPlatforms:"Все",pc:"ПК",mobile:"Мобильные",chooseGame:"Выберите игру",
      contactEyebrow:"Для студий и издателей",contactTitle:"Давайте сотрудничать.",
      contactDescription:"Открыт к предложениям о приобретении игр и издательском сотрудничестве.",
      contactDetails:"Контактные данные",email:"Эл. почта",website:"Сайт",footerNote:"Авторские миры. Новые возможности.",
      backGames:"К играм",galleryTitle:"Галерея скриншотов",close:"Закрыть",previous:"Предыдущий",next:"Следующий",
      video:"Видео",shot:"Кадр",play:"Воспроизвести видео",view:"Открыть скриншот",enlarge:"Нажмите для увеличения",
      more:"Подробнее об игре",itch:"Открыть на itch.io",itchPending:"Ссылка появится позже",
      selected:"Выбрана игра",emptyContact:"Контакт будет добавлен",youtube:"Открыть на YouTube",
      localVideoNote:"Предпросмотр из файла: Play откроет YouTube. Чтобы смотреть здесь, запустите START-PORTFOLIO.cmd из папки сайта.",
      meta:"Четыре независимые игры: Печати опасности, Monstrosity Rush, Three Four Five и UpSpell. Геймплей, трейлеры и скриншоты. Портфолио для студий и издателей.",
      title:"Портфолио игр — Печати опасности и другие проекты"
    }
  };
  const icons = {
    folder:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7V5a1 1 0 0 1 1-1h5l3 3h8a1 1 0 0 1 1 1v11H3Z"/></svg>',
    pc:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="1"/><path d="M8 21h8m-4-4v4"/></svg>',
    mobile:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M10 18h4"/></svg>',
    play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 4 12 8-12 8Z"/></svg>',
    grid:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
    amulet:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="3"/><path d="M8 9c-2 2-4 5-4 7a8 8 0 0 0 16 0c0-2-2-5-4-7Z"/></svg>',
    route:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4" r="2"/><circle cx="4" cy="20" r="2"/><circle cx="20" cy="20" r="2"/><path d="m11 6-6 12m8-12 6 12"/></svg>',
    expand:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5"/></svg>',
    store:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v10h16V10M2 6l2-3h16l2 3v3a3 3 0 0 1-5 1 3 3 0 0 1-5 0 3 3 0 0 1-5 0 3 3 0 0 1-5-1ZM9 20v-6h6v6"/></svg>'
  };
  const t = key => text[language][key] || key;
  const local = value => typeof value === "string" ? value : value?.[language] ?? value?.en ?? value?.ru ?? "";
  const escape = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const externalURL = value => {
    if (typeof value !== "string" || !value.trim()) return "";
    try { const url = new URL(value); return ["https:","http:"].includes(url.protocol) ? url.href : ""; } catch (_) { return ""; }
  };
  const mediaURL = value => {
    if (typeof value !== "string" || !value.trim()) return "";
    try { const url = new URL(value,location.href); return ["http:","https:","file:"].includes(url.protocol) ? value : ""; } catch (_) { return ""; }
  };
  const youtubeId = value => {
    try {
      const url = new URL(value);
      let id = "";
      if (url.hostname === "youtu.be") id = url.pathname.split("/")[1];
      if (["youtube.com","www.youtube.com","m.youtube.com"].includes(url.hostname)) {
        id = url.searchParams.get("v") || (/^\/(?:embed|shorts|live)\//.test(url.pathname) ? url.pathname.split("/")[2] : "");
      }
      return /^[A-Za-z0-9_-]{11}$/.test(id || "") ? id : "";
    } catch (_) { return ""; }
  };
  const currentGame = () => games.find(game => game.id === selectedGame) || games[0];
  const visibleGames = () => games.filter(game => platform === "all" || game.platforms.includes(platform));
  const gameTabs = document.getElementById("game-tabs");
  const showcase = document.getElementById("game-showcase");
  const dialog = document.getElementById("lightbox");

  function updateURL(push = false) {
    const url = new URL(location.href);
    url.searchParams.set("lang",language);
    if (platform === "all") url.searchParams.delete("platform"); else url.searchParams.set("platform",platform);
    url.hash = selectedGame;
    try { history[push ? "pushState" : "replaceState"](null,"",url); } catch (_) {}
  }
  function ensureVisible() {
    if (!visibleGames().some(game => game.id === selectedGame)) {
      selectedGame = visibleGames()[0]?.id || games[0].id;
      selectedMedia = {kind:"video",index:0,loaded:false};
    }
  }
  function renderTabs() {
    gameTabs.innerHTML = visibleGames().map(game =>
      '<button type="button" class="game-tab" role="tab" id="tab-'+escape(game.id)+'" data-game="'+escape(game.id)+'" aria-controls="game-showcase" aria-selected="'+(game.id===selectedGame)+'" tabindex="'+(game.id===selectedGame ? "0" : "-1")+'">'+icons.folder+'<span>'+escape(local(game.title))+'</span></button>'
    ).join("");
    document.querySelectorAll("[data-platform]").forEach(button => button.setAttribute("aria-pressed",String(button.dataset.platform===platform)));
  }
  function mediaScreen(game) {
    const cover = mediaURL(game.cover);
    if (selectedMedia.kind === "image") {
      const shot = game.screenshots[selectedMedia.index];
      return '<button type="button" class="screenshot-open" data-open-gallery="'+selectedMedia.index+'" aria-label="'+escape(t("view")+": "+local(shot.caption))+'"><img src="'+escape(mediaURL(shot.src))+'" alt="'+escape(local(shot.caption))+'"><span class="expand-mark">'+icons.expand+'</span></button>';
    }
    const id = youtubeId(game.youtube);
    if (canEmbedYouTube && selectedMedia.loaded && id) {
      const embedURL = new URL("https://www.youtube.com/embed/"+id);
      embedURL.search = new URLSearchParams({autoplay:"1",controls:"1",playsinline:"1",rel:"0",hl:language,origin:location.origin}).toString();
      return '<iframe id="youtube-player" src="'+escape(embedURL.href)+'" title="'+escape(local(game.title)+" — "+local(game.videoLabel))+'" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    }
    const posterStart = canEmbedYouTube ? '<button type="button" data-play-video' : '<a href="'+escape(externalURL(game.youtube))+'" target="_blank" rel="noopener"';
    const posterLabel = (canEmbedYouTube ? t("play") : t("youtube"))+": "+local(game.title);
    return posterStart+' class="video-poster" aria-label="'+escape(posterLabel)+'"><span class="poster-backdrop" aria-hidden="true" style="background-image:url(&quot;'+escape(cover)+'&quot;)"></span><img class="poster-image" src="'+escape(cover)+'" alt="" fetchpriority="high"><span class="media-badge">'+escape(local(game.videoLabel))+'</span><span class="play-symbol" aria-hidden="true">'+icons.play+'</span></'+(canEmbedYouTube ? 'button' : 'a')+'>';
  }
  function renderMedia() {
    const game = currentGame();
    const screen = document.getElementById("media-screen");
    if (!screen) return;
    screen.innerHTML = mediaScreen(game);
    const caption = document.getElementById("media-current-caption");
    caption.textContent = selectedMedia.kind==="video" ? local(game.videoLabel) : local(game.screenshots[selectedMedia.index].caption);
    const source = document.getElementById("video-source");
    source.hidden = selectedMedia.kind !== "video";
    source.href = externalURL(game.youtube);
    source.setAttribute("aria-label",t("youtube"));
    source.title = t("youtube");
    const localNote = document.getElementById("local-playback-note");
    localNote.hidden = canEmbedYouTube || selectedMedia.kind !== "video";
    localNote.textContent = t("localVideoNote");
    document.querySelectorAll("[data-media-kind]").forEach(button => {
      button.setAttribute("aria-pressed",String(button.dataset.mediaKind===selectedMedia.kind &&
        (selectedMedia.kind==="video" || Number(button.dataset.mediaIndex)===selectedMedia.index)));
    });
  }
  function renderPanel() {
    const game = currentGame();
    showcase.dataset.game = game.id;
    showcase.setAttribute("aria-labelledby","tab-"+game.id);
    const store = externalURL(game.itchUrl);
    const detailParagraphs = local(game.details);
    const details = Array.isArray(detailParagraphs) ? detailParagraphs.map(p=>'<p>'+escape(p)+'</p>').join("") : '<p>'+escape(detailParagraphs)+'</p>';
    const featureIcons = [icons.grid,icons.amulet,icons.route];
    showcase.innerHTML =
      '<div class="media-column"><div id="media-screen" class="media-screen"></div><div class="media-caption"><span id="media-current-caption"></span><a id="video-source" target="_blank" rel="noopener">YouTube</a></div><p id="local-playback-note" class="local-playback-note" hidden></p>'+
      '<div class="media-strip" role="group" style="--media-count:'+(game.screenshots.length+1)+'" aria-label="'+escape(t("galleryTitle"))+'">'+
      '<button type="button" class="media-choice" data-media-kind="video" aria-pressed="true" aria-label="'+escape(local(game.videoLabel))+'"><span class="thumb"><img src="'+escape(mediaURL(game.cover))+'" alt=""><span class="thumb-play">'+icons.play+'</span></span><span class="media-choice-label">'+escape(t("video"))+'</span></button>'+
      game.screenshots.map((shot,index)=>'<button type="button" class="media-choice" data-media-kind="image" data-media-index="'+index+'" aria-pressed="false" aria-label="'+escape(t("view")+": "+local(shot.caption))+'" title="'+escape(local(shot.caption))+'"><span class="thumb"><img src="'+escape(mediaURL(shot.src))+'" alt="" loading="lazy"></span><span class="media-choice-label">'+escape(t("shot"))+' '+(index+1)+'</span></button>').join("")+
      '</div></div><div class="game-copy"><p class="eyebrow">'+escape(local(game.genre))+'</p><h2 class="game-title" id="selected-game-title">'+escape(local(game.title))+'</h2><p class="game-subtitle">'+escape(local(game.subtitle))+'</p>'+
      '<div class="platform-badges">'+game.platforms.map(p=>'<span>'+icons[p]+escape(t(p))+'</span>').join("")+'</div>'+
      '<p class="game-description">'+escape(local(game.description))+'</p><ul class="game-features">'+game.features.map((feature,index)=>'<li>'+featureIcons[index%3]+'<span>'+escape(local(feature))+'</span></li>').join("")+'</ul>'+
      '<details class="project-details"><summary>'+escape(t("more"))+'</summary>'+details+'</details>'+
      '<div class="store-row">'+(store ? '<a class="store-link" href="'+escape(store)+'" target="_blank" rel="noopener noreferrer" aria-label="'+escape(t("itch")+": "+local(game.title))+'">'+icons.store+'itch.io</a>' : '<span class="store-placeholder">'+icons.store+'itch.io</span><span class="store-note">'+escape(t("itchPending"))+'</span>')+'</div></div>';
    renderMedia();
    document.title = local(game.title)+" — "+(language==="en" ? "Game Portfolio" : "Портфолио игр");
  }
  function renderContacts() {
    const contacts = config.contact || {};
    const email = contacts.email?.trim() || "";
    const telegram = externalURL(contacts.telegram);
    const website = externalURL(contacts.website);
    const emailSlot = document.getElementById("email-slot");
    emailSlot.innerHTML = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ?
      '<a href="mailto:'+escape(encodeURIComponent(email))+'">'+escape(email)+'</a>' : "";
    const telegramSlot = document.getElementById("telegram-slot");
    telegramSlot.innerHTML = telegram ? '<a href="'+escape(telegram)+'" target="_blank" rel="noopener noreferrer">Telegram</a>' : "";
    const websiteSlot = document.getElementById("website-slot");
    websiteSlot.innerHTML = website ? '<a href="'+escape(website)+'" target="_blank" rel="noopener noreferrer">'+escape(website.replace(/^https?:\/\//,"").replace(/\/$/,""))+'</a>' : "";
    document.getElementById("website-field").hidden = !website;
    [emailSlot,telegramSlot].forEach(slot => {
      if (!slot.textContent) slot.setAttribute("aria-label",t("emptyContact")); else slot.removeAttribute("aria-label");
    });
    const author = document.getElementById("author-name");
    author.textContent = local(config.author);
    author.hidden = !author.textContent;
  }
  function render() {
    document.documentElement.lang = language;
    document.querySelector('meta[name="description"]').content = t("meta");
    document.querySelector('meta[property="og:description"]').content = t("meta");
    document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll("[data-aria-i18n]").forEach(el => { el.setAttribute("aria-label",t(el.dataset.ariaI18n)); });
    document.querySelectorAll("[data-language]").forEach(button => button.setAttribute("aria-pressed",String(button.dataset.language===language)));
    renderTabs();
    renderPanel();
    renderContacts();
    announce();
  }
  function announce() { document.getElementById("selection-status").textContent=t("selected")+": "+local(currentGame().title); }
  function selectGame(id, push = true) {
    if (!visibleGames().some(game=>game.id===id)) return;
    if (selectedGame!==id) {
      selectedGame=id;
      selectedMedia={kind:"video",index:0,loaded:false};
      renderTabs();renderPanel();announce();
    }
    updateURL(push);
  }
  function renderLightbox() {
    const game = currentGame(), shot = game.screenshots[galleryIndex];
    document.getElementById("lightbox-image").src = mediaURL(shot.src);
    document.getElementById("lightbox-image").alt = local(shot.caption);
    document.getElementById("lightbox-title").textContent = local(game.title);
    document.getElementById("lightbox-caption").textContent = local(shot.caption)+" · "+(galleryIndex+1)+" / "+game.screenshots.length;
  }
  function stepGallery(step) {
    const count=currentGame().screenshots.length;
    galleryIndex=(galleryIndex+step+count)%count;
    renderLightbox();
  }
  document.addEventListener("click",event=>{
    const langButton=event.target.closest("[data-language]");
    if (langButton) {
      language=langButton.dataset.language;
      try { localStorage.setItem("portfolio-showcase-language",language); } catch (_) {}
      selectedMedia.loaded=false;
      render();updateURL();return;
    }
    const filter=event.target.closest("[data-platform]");
    if (filter) {
      platform=filter.dataset.platform;ensureVisible();renderTabs();renderPanel();announce();updateURL();return;
    }
    const gameButton=event.target.closest(".game-tab[data-game]");
    if (gameButton) { selectGame(gameButton.dataset.game);return; }
    const mediaButton=event.target.closest("[data-media-kind]");
    if (mediaButton) {
      selectedMedia={kind:mediaButton.dataset.mediaKind,index:Number(mediaButton.dataset.mediaIndex)||0,loaded:false};
      renderMedia();return;
    }
    if (event.target.closest("[data-play-video]")) {
      if (youtubeId(currentGame().youtube)) { selectedMedia.loaded=true;renderMedia(); }
      return;
    }
    const imageButton=event.target.closest("[data-open-gallery]");
    if (imageButton) {
      galleryIndex=Number(imageButton.dataset.openGallery);galleryFocus=imageButton;
      renderLightbox();dialog.showModal();return;
    }
    const galleryStep=event.target.closest("[data-gallery-step]");
    if (galleryStep) stepGallery(Number(galleryStep.dataset.galleryStep));
  });
  gameTabs.addEventListener("keydown",event=>{
    if (!["ArrowLeft","ArrowRight","Home","End"].includes(event.key)) return;
    const focusedGame=event.target.closest(".game-tab")?.dataset.game || selectedGame;
    const visible=visibleGames(), current=visible.findIndex(game=>game.id===focusedGame);
    let next=current;
    if (event.key==="ArrowLeft") next=(current-1+visible.length)%visible.length;
    if (event.key==="ArrowRight") next=(current+1)%visible.length;
    if (event.key==="Home") next=0;
    if (event.key==="End") next=visible.length-1;
    event.preventDefault();selectGame(visible[next].id);
    document.getElementById("tab-"+selectedGame)?.focus({preventScroll:true});
  });
  dialog.addEventListener("click",event=>{
    if (event.target!==dialog) return;
    const rect=dialog.getBoundingClientRect();
    if (event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom) dialog.close();
  });
  dialog.addEventListener("keydown",event=>{
    if (event.key==="ArrowLeft"||event.key==="ArrowRight") { event.preventDefault();stepGallery(event.key==="ArrowLeft"?-1:1); }
  });
  dialog.addEventListener("close",()=>{ if (galleryFocus?.isConnected) galleryFocus.focus(); });
  function readRoute() {
    const requested=games.find(game=>game.id===decodeHash());
    if (!requested) return;
    const routeParams=new URLSearchParams(location.search);
    if (supportedLanguages.includes(routeParams.get("lang"))) language=routeParams.get("lang");
    platform=["pc","mobile"].includes(routeParams.get("platform")) ? routeParams.get("platform") : "all";
    if (platform!=="all"&&!requested.platforms.includes(platform)) platform="all";
    selectedGame=requested.id;selectedMedia={kind:"video",index:0,loaded:false};
    render();announce();
  }
  window.addEventListener("popstate",readRoute);
  window.addEventListener("hashchange",()=>{
    if (games.some(game=>game.id===decodeHash())&&decodeHash()!==selectedGame) readRoute();
  });
  if (platform!=="all"&&!currentGame().platforms.includes(platform)) {
    if (games.some(game=>game.id===decodeHash())) platform="all"; else ensureVisible();
  }
  render();
})();
