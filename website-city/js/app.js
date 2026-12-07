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
  const ISO = 50; // classic angle = tilt 0; the slider is an offset from it
  const KEY = "webcity.settings";
  let st = { tilt: -18, names: "wall" };
  try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  st.tilt = Math.max(-18, Math.min(18, Number(st.tilt) || 0));
  if (st.names !== "tip") st.names = "wall";
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
  const apply = () => {
    $("tilt").value = st.tilt;
    city.setTilt(ISO + st.tilt);
    $("names-wall").setAttribute("aria-pressed", String(st.names === "wall"));
    $("names-tip").setAttribute("aria-pressed", String(st.names === "tip"));
    city.setNames(st.names === "wall");
  };
  $("tilt").oninput = (e) => { st.tilt = Number(e.target.value); city.setTilt(ISO + st.tilt); save(); };
  $("names-wall").onclick = () => { st.names = "wall"; apply(); save(); };
  $("names-tip").onclick = () => { st.names = "tip"; apply(); save(); };
  apply();
  DISTRICTS.forEach((d, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "wc-chip"; b.textContent = d.name;
    b.onclick = () => { close(); city.focusDistrict(i); };
    $("chips").append(b);
  });
}
main();
