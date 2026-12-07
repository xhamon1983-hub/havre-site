// Animations douces des maquettes d'écrans (pages « Le projet », FR et EN).
// Motion (motion.dev) est copié dans assets/js/motion.min.js : voir docs/architecture.md.
//
// Règles pour ce public (enfants anxieux, parents fatigués) :
//  - lent et doux partout : pas de rebond sec, pas de clignotement ;
//  - si la personne a demandé « réduire les animations » dans son système,
//    on n'anime rien : les maquettes restent telles quelles.
import { animate, inView, stagger } from "./motion.min.js";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const lang = document.documentElement.lang === "en" ? "en" : "fr";

if (!reduceMotion) {
  // Signale au CSS que les animations d'apparition vont se faire
  // (les éléments concernés démarrent invisibles, voir .js-anim dans havre.css).
  document.documentElement.classList.add("js-anim");

  appearOnScroll();
  breathe();
  slideGauge();
  growDayBars();
  drawProChart();
}

// 1. Les téléphones et l'écran Pro apparaissent en fondu, l'un après l'autre.
function appearOnScroll() {
  document.querySelectorAll(".screens, .laptop").forEach((group) => {
    const items = group.matches(".laptop") ? [group] : group.querySelectorAll(".screen-item");
    inView(group, () => {
      animate(items, { opacity: 1, y: 0 }, { duration: 0.9, delay: stagger(0.18), ease: "easeOut" });
    }, { amount: 0.2 });
  });
}

// 2. Renardo respire : un léger gonflement sur 5 secondes, en boucle.
//    Le grand cercle de la pause respire plus amplement, sur 8 secondes
//    (4 s pour inspirer, 4 s pour expirer), et les consignes suivent.
function breathe() {
  document.querySelectorAll(".m-avatar, .m-mascot.selected span").forEach((el) => {
    animate(el, { scale: [1, 1.05, 1] }, { duration: 5, repeat: Infinity, ease: "easeInOut" });
  });

  document.querySelectorAll(".m-breathe").forEach((pause) => {
    const circle = pause.querySelector(".m-circle");
    const title = pause.querySelector(".m-title");
    const hint = pause.querySelector(".m-sub");
    const dots = pause.querySelectorAll(".m-dots i");
    const words = lang === "en"
      ? [["Breathe in…", "Fill your tummy like a balloon."], ["Breathe out…", "Blow out very slowly."]]
      : [["Inspire…", "Gonfle ton ventre comme un ballon."], ["Expire…", "Souffle tout doucement."]];

    animate(circle, { scale: [1, 1.12, 1] }, { duration: 8, repeat: Infinity, ease: "easeInOut" });

    let step = 0;
    setInterval(() => {
      step += 1;
      const [t, h] = words[step % 2];
      if (title) title.textContent = t;
      if (hint) hint.textContent = h;
      // Une respiration complète = un point de plus (5 points, puis on recommence).
      if (step % 2 === 0) {
        const done = (step / 2) % (dots.length + 1);
        dots.forEach((d, i) => d.classList.toggle("on", i < done));
      }
    }, 4000);
  });
}

// 3. La jauge de l'enfant : la poignée part du bas (calme) et glisse
//    jusqu'à sa position, avec un ressort bien amorti, sans à-coup.
function slideGauge() {
  document.querySelectorAll(".m-gauge").forEach((gauge) => {
    const handle = gauge.querySelector(".m-handle");
    if (!handle) return;
    const target = handle.style.top || getComputedStyle(handle).top;
    handle.style.top = "150px"; // en bas (calme) dès le départ, pour éviter un saut
    inView(gauge, () => {
      animate(handle, { top: ["150px", target] }, {
        type: "spring", stiffness: 50, damping: 16, mass: 1.2, delay: 0.5,
      });
    }, { amount: 0.6 });
  });
}

// 4. Le tableau du parent : les barres de la journée s'étirent de gauche à droite.
function growDayBars() {
  document.querySelectorAll(".m-day").forEach((day) => {
    const bars = day.querySelectorAll("i");
    bars.forEach((b) => { b.style.transformOrigin = "left center"; });
    inView(day, () => {
      animate(bars, { scaleX: [0, 1], opacity: [0, 1] }, {
        duration: 0.7, delay: stagger(0.12, { startDelay: 0.4 }), ease: "easeOut",
      });
    }, { amount: 0.6 });
  });
}

// 5. HAVRE Pro : la courbe de la semaine se trace, puis les points et
//    les étiquettes apparaissent.
function drawProChart() {
  document.querySelectorAll(".pro-chart svg").forEach((svg) => {
    const line = svg.querySelector("polyline");
    // Les groupes des points et des étiquettes (pas celui des jours, qui reste visible).
    const marks = [...svg.querySelectorAll("g")].filter((g) => g.querySelector("circle, rect"));
    if (!line) return;
    marks.forEach((m) => { m.style.opacity = 0; });
    // Bouts du trait carrés pendant le tracé : avec des bouts ronds, un point
    // parasite apparaît à l'extrémité du tracé. On remet les bouts ronds à la fin.
    const cap = line.getAttribute("stroke-linecap");
    inView(svg, () => {
      line.setAttribute("stroke-linecap", "butt");
      animate(line, { pathLength: [0, 1] }, { duration: 1.8, delay: 0.4, ease: "easeInOut" })
        .then(() => { if (cap) line.setAttribute("stroke-linecap", cap); });
      animate(marks, { opacity: 1 }, { duration: 0.6, delay: stagger(0.25, { startDelay: 1.6 }) });
    }, { amount: 0.5 });
  });
}
