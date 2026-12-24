/* The rail scrolls natively. On small screens each portrait has its own snap point. */
(function () {
  "use strict";
  var hero = document.querySelector(".hero");
  if (!hero) return;
  var rail = hero.querySelector(".slides");
  var spreads = Array.from(rail.querySelectorAll(".spread"));
  var frames = Array.from(rail.querySelectorAll(".slide"));
  var tabs = Array.from(hero.querySelectorAll(".chapter-tab"));
  var controls = hero.querySelector(".hero-ctl");
  var now = hero.querySelector(".now");
  var single = matchMedia("(max-aspect-ratio: 1/1)");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)");
  var current, target, timer;

  function stops() { return single.matches ? frames : spreads; }
  function at() { return Math.round(rail.scrollLeft / rail.clientWidth) || 0; }
  function show() {
    var items = stops();
    var index = Math.max(0, Math.min(at(), items.length - 1));
    var item = items[index];
    if (current === item) return;
    current = item;
    var spread = item.closest(".spread");
    tabs.forEach(function (button, i) {
      if (spreads[i] === spread) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
    now.textContent = spread.dataset.label;
    var count = document.createElement("small");
    count.textContent = String(index + 1).padStart(2, "0") + " / " + String(items.length).padStart(2, "0");
    now.appendChild(count);
  }
  function go(i, instant) {
    var n = stops().length;
    target = (i + n) % n;
    rail.scrollTo({left: target * rail.clientWidth,
      behavior: instant || reduce.matches || Math.abs(at() - target) > 1 ? "auto" : "smooth"});
    if (target === at()) { target = null; show(); }
  }
  function step(direction) { go((target == null ? at() : target) + direction); }
  rail.addEventListener("scroll", function () {
    show();
    clearTimeout(timer);
    timer = setTimeout(function () { target = null; }, 130);
  }, {passive:true});
  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { go(i); });
  });
  controls.querySelector(".prev").addEventListener("click", function () { step(-1); });
  controls.querySelector(".next").addEventListener("click", function () { step(1); });
  hero.addEventListener("keydown", function (event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    step(event.key === "ArrowLeft" ? -1 : 1);
    if (event.target.closest(".slide")) {
      var item = stops()[target == null ? at() : target];
      (single.matches ? item : item.querySelector(".slide")).focus({preventScroll:true});
    }
  });
  window.addEventListener("resize", function () {
    if (!current) return;
    var anchor = current.matches(".slide") ? current : current.querySelector(".slide");
    go(stops().indexOf(single.matches ? anchor : anchor.closest(".spread")), true);
  });
  controls.hidden = false;
  show();
})();
