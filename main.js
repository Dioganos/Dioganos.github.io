const LINKEDIN_URL = "https://www.linkedin.com/in/mehmet-emircan-dede";
const EMAIL = "m.emircan.dede34@gmail.com";
const MEDIA_VERSION = "2";

const WORK_VIDEOS = [
  "5173", "5174", "5175", "5176", "5177", "5178", "5179", "5180", "5181", "5182",
  "5183", "5184", "5185", "5186", "5187", "5188", "5189", "5190", "5192",
  "5193", "5194", "5195", "5196", "5197", "5198", "5200", "5201", "5202"
].map((id) => ({
  src: `videos/work/${id}.mp4`,
  poster: `videos/work/posters/${id}.jpg`,
  title: ""
}));

function mediaUrl(path) {
  return `${path}?v=${MEDIA_VERSION}`;
}

function selectPreviewVideos(items, limit) {
  if (limit <= 0) return [];
  return items
    .filter((item) => item.ratio > 0)
    .sort((a, b) => b.ratio - a.ratio)
    .slice(0, limit);
}

function isModalBackdropClick(target, modal) {
  return target === modal;
}

function configurePreviewVideo(video) {
  video.muted = true;
  video.defaultMuted = true;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { MEDIA_VERSION, WORK_VIDEOS, configurePreviewVideo, mediaUrl, selectPreviewVideos, isModalBackdropClick };
}

const seconds = { 5173:43, 5174:27, 5175:41, 5176:70, 5177:66, 5178:29, 5179:37, 5180:19, 5181:33, 5182:75, 5183:44, 5184:13, 5185:41, 5186:32, 5187:56, 5188:24, 5189:50, 5190:40, 5192:40, 5193:13, 5194:37, 5195:18, 5196:10, 5197:28, 5198:21, 5200:50, 5201:27, 5202:33 };

if (typeof document !== "undefined") (function () {
  "use strict";
  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  $("#yr").textContent = new Date().getFullYear();
  $("#linkedin").href = LINKEDIN_URL;
  $("#email").href = "mailto:" + EMAIL;
  const menu = $("#menu"), nav = $("#nav"), grid = $("#work-grid"), expand = $("#expand");
  const modal = $("#work-modal"), video = modal.querySelector("video");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const featured = ["5189","5185","5178","5201","5186","5183","5193","5175","5174","5180"];
  const idOf = item => item.src.match(/(\d+)\.mp4$/)[1];
  const byId = new Map(WORK_VIDEOS.map(item => [idOf(item), item]));
  const items = featured.map(id => byId.get(id)).concat(WORK_VIDEOS.filter(item => !featured.includes(idOf(item))));
  const names = {
    5173:"Project Makeover",5175:"Heroes & Dragons",5177:"Match Masters",5178:"Summoners War",
    5180:"Fanatics",5183:"Harry Potter: Hogwarts Mystery",
    5184:"Merge Mansion",5185:"Merge Mansion",5186:"Top Goal",5188:"Hexa Fall",
    5189:"Toon Blast",5190:"Toon Blast",5193:"Car Flow",5196:"Star Trek Fleet Command",
    5201:"Harvest Jam",5202:"Blitz"
  };
  let lang = "en", index = 0, expanded = false, previousFocus;
  const tr = (en, turkish) => lang === "tr" ? turkish : en;
  const label = (el, text) => el.setAttribute("aria-label",text);
  const clipName = i => names[idOf(items[i])] || tr("Gameplay","Oynanış");
  const translations = all("[data-tr]").map(el => [el, el.textContent]);
  const motion = $("#motion");
  function setMotion(still) {
    motion.classList.toggle("still",still);
    const url = still ? "img/istanbul-still.svg" : "img/istanbul.svg";
    if ($("#sky").getAttribute("src") !== url) $("#sky").src = url;
    motion.title = still ? tr("Play animation","Animasyonu oynat") : tr("Pause animation","Animasyonu duraklat");
    label(motion,motion.title);
  }
  motion.onclick = () => setMotion(!motion.classList.contains("still"));
  reduce.addEventListener("change",() => setMotion(reduce.matches));
  setMotion(reduce.matches);

  function setMenu(open) {
    menu.setAttribute("aria-expanded",String(open));
    nav.classList.toggle("open",open);
  }
  menu.onclick = () => setMenu(!nav.classList.contains("open"));
  document.addEventListener("click", e => {
    if (!menu.contains(e.target)) setMenu(false);
  });
  document.addEventListener("focusin",e => { if (!e.target.closest("header")) setMenu(false); });
  window.matchMedia("(max-width:790px)").addEventListener("change",()=>setMenu(false));

  const prev = $(".gallery-tools .prev"), next = $(".gallery-tools .next");
  const cards = items.map((item,i) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "work-card";
    card.setAttribute("aria-haspopup","dialog");
    const pic = new Image();
    pic.alt = "";
    pic.loading = i < 5 ? "eager" : "lazy";
    pic.width = 270;
    pic.height = 480;
    pic.src = mediaUrl(item.poster);
    const dur = seconds[idOf(item)];
    const badge = document.createElement("span");
    badge.className = "duration";
    badge.innerHTML = '<svg aria-hidden="true"><use href="#play"/></svg>';
    badge.append(Math.floor(dur / 60) + ":" + String(dur % 60).padStart(2,"0"));
    card.append(pic,badge);
    card.onclick = () => { previousFocus = card; show(i); };
    grid.append(card);
    return card;
  });
  function controls() {
    prev.disabled = grid.scrollLeft < 2;
    next.disabled = grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 2;
    prev.hidden = next.hidden = expanded;
    expand.setAttribute("aria-expanded",String(expanded));
    $("#expand span").textContent = expanded ? tr("Show less","Daralt") : tr("View all ","Tümü · ") + items.length;
  }
  function scrollCards(direction) {
    const step = cards[1].offsetLeft - cards[0].offsetLeft;
    const count = Math.round(grid.clientWidth / step);
    grid.scrollBy({left:direction*step*count,behavior:reduce.matches?"instant":"smooth"});
  }
  prev.onclick = () => scrollCards(-1);
  next.onclick = () => scrollCards(1);
  grid.addEventListener("scroll",controls,{passive:true});
  new ResizeObserver(controls).observe(grid);
  expand.onclick = () => {
    expanded = !expanded;
    grid.classList.toggle("expanded",expanded);
    grid.scrollLeft = 0;
    controls();
  };

  function show(i) {
    index = (i + items.length) % items.length;
    const item = items[index];
    $("#clip-title").textContent = clipName(index);
    $("#position").textContent = (index+1)+" / "+items.length;
    $(".fallback").hidden = true;
    video.pause();
    if (!modal.open) configurePreviewVideo(video);
    video.poster = mediaUrl(item.poster);
    // Previews share the recordings already on GitHub Pages.
    const url = new URL(mediaUrl(item.src), "https://dioganos.github.io/").href;
    $(".fallback").href = video.src = url;
    if (!modal.open) {
      modal.showModal();
      $("#close").focus();
    }
    video.play().catch(() => {});
  }
  video.addEventListener("error",() => { if(modal.open && video.hasAttribute("src")) $(".fallback").hidden = false; });
  $("#close").onclick = () => modal.close();
  $("#work-modal .prev").onclick = () => show(index-1);
  $("#work-modal .next").onclick = () => show(index+1);
  modal.addEventListener("click",e => { if(isModalBackdropClick(e.target,modal)) modal.close(); });
  modal.addEventListener("close",() => {
    video.pause();
    video.removeAttribute("src");
    video.removeAttribute("poster");
    video.load();
    previousFocus?.focus({preventScroll:true});
  });
  document.addEventListener("keydown",e => {
    if(e.key==="Escape" && nav.classList.contains("open")) { setMenu(false);menu.focus(); }
    if(!modal.open || e.target===video) return;
    if(e.key==="ArrowLeft") show(index-1);
    if(e.key==="ArrowRight") show(index+1);
  });

  function translate(nextLang) {
    lang = nextLang;
    document.documentElement.lang = lang;
    document.title = tr("Mehmet Emircan Dede · Game Developer in Istanbul","Mehmet Emircan Dede · Oyun Geliştirici");
    translations.forEach(([el,eng]) => el.textContent=tr(eng,el.dataset.tr));
    $("#language").textContent = tr("TR","EN");
    $("#language").lang = tr("tr","en");
    label($("#language"),tr("Türkçeye geç","Switch to English"));
    label(menu,tr("Menu","Menü"));
    label(nav,tr("Navigation","Gezinme"));
    label(grid,tr("Gameplay clips","Oynanış videoları"));
    label(prev,tr("Previous clips","Önceki videolar"));
    label(next,tr("Next clips","Sonraki videolar"));
    label($("#close"),tr("Close","Kapat"));
    label($("#work-modal .prev"),tr("Previous clip","Önceki video"));
    label($("#work-modal .next"),tr("Next clip","Sonraki video"));
    cards.forEach((card,i)=>label(card,clipName(i)+" · "+tr("Watch clip ","Videoyu izle ")+(i+1)+" · "+card.textContent));
    setMotion(motion.classList.contains("still"));
    controls();
  }
  $("#language").onclick = () => {
    translate(tr("tr","en"));
    try { localStorage.setItem("portfolio-lang",lang); } catch {}
  };
  try { if (localStorage.getItem("portfolio-lang")==="tr") lang="tr"; } catch {}
  translate(lang);
})();
