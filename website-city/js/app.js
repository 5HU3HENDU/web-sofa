import { setData, createCity, logoSrc, SITES, DISTRICTS } from "./city.js";

const $ = (id) => document.getElementById(id);
const stage = $("stage"), canvas = $("canvas"), card = $("card");
let city = null;

function showCard(id) {
  const s = SITES.find((x) => x.id === id);
  if (!s) { card.hidden = true; return; }
  const logo = $("card-logo");
  logo.style.background = s.brand.toLowerCase() === "#f5c518" ? "#1b1b1b" : "#fff";
  logo.style.borderColor = s.brand;
  logo.querySelector("img").src = logoSrc(s);
  $("card-name").textContent = s.name;
  $("card-cat").textContent = s.cat;
  $("card-desc").textContent = s.desc;
  const a = $("card-link");
  a.href = "https://" + s.domain;
  a.textContent = "Visit " + s.domain + " \u2197";
  card.setAttribute("aria-label", s.name);
  card.hidden = false;
}
function close() { card.hidden = true; city && city.setSelected(null); }

async function main() {
  const res = await fetch("data/sites.json");
  setData(await res.json());
  $("sub").textContent = SITES.length + " sites in " + (DISTRICTS.length - 1) + " districts. Drag to move, pinch or scroll to zoom, tap a building.";
  city = createCity(canvas, showCard);
  new ResizeObserver(() => city.resize()).observe(stage);
  $("card-x").onclick = close;
  $("zoom-out").onclick = () => city.zoomBy(1 / 1.5);
  $("zoom-in").onclick = () => city.zoomBy(1.5);
  $("reset").onclick = () => { close(); city.reset(); };
  $("gear").onclick = () => {
    const open = $("settings").hidden;
    $("settings").hidden = !open;
    $("gear").setAttribute("aria-expanded", String(open));
  };
  const ISO = 50; // classic isometric angle = tilt 0; the slider is an offset from it
  const setMode = (iso) => {
    $("mode-iso").setAttribute("aria-pressed", String(iso));
    $("mode-25d").setAttribute("aria-pressed", String(!iso));
    $("tilt-row").hidden = iso;
    if (iso) { $("tilt").value = 0; city.setTilt(ISO); }
    if (!iso) city.setTilt(ISO + Number($("tilt").value));
  };
  $("mode-iso").onclick = () => setMode(true);
  $("mode-25d").onclick = () => setMode(false);
  $("tilt").oninput = (e) => city.setTilt(ISO + Number(e.target.value));
  setMode(false);
  DISTRICTS.forEach((d, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "wc-chip"; b.textContent = d.name;
    b.onclick = () => { close(); city.focusDistrict(i); };
    $("chips").append(b);
  });
}
main();
