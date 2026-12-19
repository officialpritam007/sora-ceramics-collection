import "./style.css";
import {
  products,
  formatINR,
  stockNote,
  FREE_SHIPPING_THRESHOLD,
  FLAT_SHIPPING,
  type Product,
  type Category,
} from "./data";

/* ---------- SVG vessel illustrations (original, drawn per shape) ---------- */

function vesselSvg(p: Product, decorative = true): string {
  const c = p.colour;
  const s = p.shade;
  const label = decorative ? `aria-hidden="true"` : `role="img" aria-label="${p.name} illustration"`;
  const speckles = `<circle cx="78" cy="96" r="2.2" fill="${s}" opacity=".5"/><circle cx="112" cy="122" r="1.8" fill="${s}" opacity=".45"/><circle cx="94" cy="142" r="2" fill="${s}" opacity=".4"/><circle cx="122" cy="84" r="1.6" fill="#fff" opacity=".35"/>`;
  const ground = `<ellipse cx="100" cy="176" rx="52" ry="7" fill="${s}" opacity=".22"/>`;

  let body = "";
  switch (p.shape) {
    case "mug":
      body = `
        <path d="M138 74c22-4 34 10 32 28-2 20-18 30-36 28" fill="none" stroke="${s}" stroke-width="11" stroke-linecap="round"/>
        <path d="M56 52h88l-6 112c-.4 7-6 12-13 12H75c-7 0-12.6-5-13-12z" fill="${c}"/>
        <path d="M56 52h88l-1.6 30H57.6z" fill="${s}" opacity=".55"/>
        <ellipse cx="100" cy="52" rx="44" ry="8" fill="${s}"/>
        <ellipse cx="100" cy="51" rx="36" ry="5.5" fill="#3a2a1c"/>
        <path d="M70 66c-2 34-1 66 3 96" stroke="#fff" stroke-width="5" fill="none" opacity=".22" stroke-linecap="round"/>`;
      break;
    case "bowl":
      body = `
        <path d="M28 76h144c-3 46-30 78-62 84h-20c-32-6-59-38-62-84z" fill="${c}"/>
        <path d="M28 76h144c-.8 12-3.4 23-7.4 33H35.4C31.4 99 28.8 88 28 76z" fill="${s}" opacity=".5"/>
        <ellipse cx="100" cy="76" rx="72" ry="11" fill="${s}"/>
        <ellipse cx="100" cy="75" rx="61" ry="8" fill="${c}"/>
        <path d="M82 162h36l4 12H78z" fill="${s}"/>
        <path d="M48 94c4 24 16 42 32 52" stroke="#fff" stroke-width="5" fill="none" opacity=".2" stroke-linecap="round"/>`;
      break;
    case "vase":
      body = `
        <path d="M84 30h32c1 16 4 26 12 38 12 18 18 34 18 52 0 34-20 56-46 56S54 154 54 120c0-18 6-34 18-52 8-12 11-22 12-38z" fill="${c}"/>
        <path d="M84 30h32l1.4 20H82.6z" fill="${s}" opacity=".6"/>
        <ellipse cx="100" cy="30" rx="16" ry="4.5" fill="${s}"/>
        <path d="M72 84c-8 16-11 30-10 46" stroke="#fff" stroke-width="5" fill="none" opacity=".22" stroke-linecap="round"/>
        <path d="M118 66c10 14 16 30 17 48-6 3-14 1-19-5-6-8-6-28 2-43z" fill="${s}" opacity=".45"/>`;
      break;
    case "plate":
      body = `
        <ellipse cx="100" cy="118" rx="84" ry="34" fill="${c}"/>
        <ellipse cx="100" cy="112" rx="84" ry="34" fill="${c}"/>
        <ellipse cx="100" cy="112" rx="62" ry="24" fill="${s}" opacity=".45"/>
        <ellipse cx="100" cy="111" rx="52" ry="19" fill="${c}"/>
        <path d="M30 104c14-12 40-20 70-20" stroke="#fff" stroke-width="5" fill="none" opacity=".25" stroke-linecap="round"/>
        <ellipse cx="100" cy="150" rx="34" ry="6" fill="${s}" opacity=".7"/>`;
      break;
    case "jug":
      body = `
        <path d="M132 66c20 0 30 14 27 30-3 18-17 26-32 24" fill="none" stroke="${s}" stroke-width="10" stroke-linecap="round"/>
        <path d="M74 44h44l8 22c10 14 14 30 14 48 0 36-18 62-44 62S52 150 52 114c0-18 5-34 14-48z" fill="${c}"/>
        <ellipse cx="96" cy="44" rx="22" ry="6" fill="${s}"/>`;
      break;
  }
  return `<svg viewBox="0 0 200 190" ${label} focusable="false">${ground}${body}${speckles}</svg>`;
}

/* ---------- State ---------- */

type Filter = Category | "all";
type SortKey = "featured" | "price-asc" | "price-desc" | "name";

let activeFilter: Filter = "all";
let activeSort: SortKey = "featured";
const cart = new Map<string, number>();
let lastFocused: HTMLElement | null = null;
let orderPlaced = false;

const $ = <T extends HTMLElement>(sel: string): T => {
  const el = document.querySelector<T>(sel);
  if (!el) throw new Error(`Missing element: ${sel}`);
  return el;
};

const grid = $<HTMLUListElement>("#product-grid");
const emptyState = $<HTMLParagraphElement>("#empty-state");
const resultCount = $<HTMLParagraphElement>("#result-count");
const badge = $<HTMLSpanElement>("#cart-badge");
const live = $<HTMLParagraphElement>("#cart-live");
const drawer = $<HTMLElement>("#cart-drawer");
const backdrop = $<HTMLDivElement>("#drawer-backdrop");
const cartBody = $<HTMLDivElement>("#cart-body");
const quickView = $<HTMLDialogElement>("#quick-view");
const qvContent = $<HTMLDivElement>("#qv-content");

function byId(id: string): Product {
  const p = products.find((item) => item.id === id);
  if (!p) throw new Error(`Unknown product: ${id}`);
  return p;
}

/* ---------- Collection rendering ---------- */

function visibleProducts(): Product[] {
  const filtered =
    activeFilter === "all" ? [...products] : products.filter((p) => p.category === activeFilter);
  switch (activeSort) {
    case "price-asc":
      return filtered.sort((a, b) => a.price - b.price);
    case "price-desc":
      return filtered.sort((a, b) => b.price - a.price);
    case "name":
      return filtered.sort((a, b) => a.name.localeCompare(b.name));
    default:
      return filtered;
  }
}

function renderGrid(): void {
  const list = visibleProducts();
  grid.innerHTML = list
    .map(
      (p, i) => `
      <li class="product-card span-${p.span}" style="--i:${i}">
        <button class="product-art" type="button" data-view="${p.id}" style="background:${p.tint}"
          aria-label="Quick view ${p.name}">${vesselSvg(p)}</button>
        <div class="product-body">
          <div class="product-meta"><span>${p.sku}</span><span>${p.dimensions}</span></div>
          <h3 class="product-name"><button type="button" data-view="${p.id}">${p.name}</button></h3>
          <p class="product-glaze">${p.glaze} glaze</p>
          <p class="product-blurb">${p.blurb}</p>
          <div class="product-foot">
            <span>
              <span class="price">${formatINR(p.price)}</span><br />
              <span class="stock${p.stock <= 6 ? " low" : ""}">${stockNote(p.stock)}</span>
            </span>
            <button class="add-btn" type="button" data-add="${p.id}" ${p.stock <= 0 ? "disabled" : ""}>
              ${p.stock <= 0 ? "Sold out" : "Add to basket"}
            </button>
          </div>
        </div>
      </li>`,
    )
    .join("");
  emptyState.hidden = list.length > 0;
  resultCount.textContent =
    list.length === 1 ? "1 piece on this shelf" : `${list.length} pieces on this shelf`;
}

/* ---------- Cart ---------- */

function cartCount(): number {
  return [...cart.values()].reduce((sum, n) => sum + n, 0);
}
function cartSubtotal(): number {
  return [...cart.entries()].reduce((sum, [id, n]) => sum + byId(id).price * n, 0);
}

function announce(message: string): void {
  live.textContent = "";
  window.setTimeout(() => {
    live.textContent = message;
  }, 30);
}

function syncBadge(pop = false): void {
  const count = cartCount();
  if (pop) { badge.classList.remove("pop"); void badge.offsetWidth; badge.classList.add("pop"); }
  badge.textContent = String(count);
  badge.setAttribute("aria-label", count === 1 ? "1 item" : `${count} items`);
}

function addToCart(id: string, openDrawer = false): void {
  const p = byId(id);
  const current = cart.get(id) ?? 0;
  if (current >= p.stock) {
    announce(`Only ${p.stock} of ${p.name} in this firing — your basket already holds them all.`);
    if (openDrawer) openCart();
    return;
  }
  cart.set(id, current + 1);
  orderPlaced = false;
  syncBadge(true);
  renderCart();
  announce(`${p.name} added to basket. ${cartCount()} item${cartCount() === 1 ? "" : "s"} in total.`);
  if (openDrawer) openCart();
}

function setQty(id: string, qty: number): void {
  const p = byId(id);
  if (qty <= 0) {
    cart.delete(id);
    announce(`${p.name} removed from basket.`);
  } else {
    cart.set(id, Math.min(qty, p.stock));
    announce(`${p.name} quantity ${Math.min(qty, p.stock)}.`);
  }
  syncBadge();
  renderCart();
}

function renderCart(): void {
  if (orderPlaced) {
    cartBody.innerHTML = `
      <div class="order-placed">
        <p class="tick" aria-hidden="true">✓</p>
        <h3>Order placed — thank you!</h3>
        <p>Your pieces will be wrapped in paper and straw and dispatched from Bengaluru within 2 working days. A confirmation is on its way to your inbox.</p>
        <button class="btn btn-dark" type="button" id="continue-shopping">Continue browsing</button>
      </div>`;
    $("#continue-shopping").addEventListener("click", closeCart);
    return;
  }

  if (cart.size === 0) {
    cartBody.innerHTML = `
      <div class="cart-empty">
        <p>Your basket is empty.</p>
        <p>The winter shelf is waiting — pieces go quickly once the kiln letter lands.</p>
        <a class="btn btn-dark" href="#collection" id="empty-shop-link">Browse the collection</a>
      </div>`;
    $("#empty-shop-link").addEventListener("click", closeCart);
    return;
  }

  const subtotal = cartSubtotal();
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING;
  const remaining = FREE_SHIPPING_THRESHOLD - subtotal;
  const pct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const lines = [...cart.entries()]
    .map(([id, qty]) => {
      const p = byId(id);
      return `
      <li class="cart-line">
        <div class="cart-line-art" style="background:${p.tint}">${vesselSvg(p)}</div>
        <div>
          <h3>${p.name}</h3>
          <span class="mono">${p.sku} · ${formatINR(p.price)} each</span>
          <div class="qty">
            <button type="button" data-dec="${id}" aria-label="Decrease quantity of ${p.name}">−</button>
            <span aria-label="Quantity">${qty}</span>
            <button type="button" data-inc="${id}" aria-label="Increase quantity of ${p.name}" ${qty >= p.stock ? "disabled" : ""}>+</button>
            <button type="button" class="remove-btn" data-remove="${id}">Remove</button>
          </div>
          ${qty >= p.stock ? `<p class="stock low">That is all ${p.stock} from this firing.</p>` : ""}
        </div>
        <strong class="mono">${formatINR(p.price * qty)}</strong>
      </li>`;
    })
    .join("");

  cartBody.innerHTML = `
    <div class="ship-progress">
      <p>${remaining > 0
        ? `Add <strong>${formatINR(remaining)}</strong> more for free shipping across India.`
        : `<strong>Free shipping unlocked.</strong> Nicely done.`}</p>
      <div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="${FREE_SHIPPING_THRESHOLD}"
        aria-valuenow="${Math.min(subtotal, FREE_SHIPPING_THRESHOLD)}" aria-label="Progress to free shipping">
        <div class="progress-fill" style="width:${pct}%"></div>
      </div>
    </div>
    <ul class="cart-lines">${lines}</ul>
    <div class="cart-totals">
      <div><span>Subtotal</span><span class="mono">${formatINR(subtotal)}</span></div>
      <div><span>Shipping</span><span class="mono">${shipping === 0 ? "Free" : formatINR(shipping)}</span></div>
      <div class="grand"><span>Total</span><span class="mono">${formatINR(subtotal + shipping)}</span></div>
    </div>
    <button class="btn btn-clay" type="button" id="checkout-btn">Place order · ${formatINR(subtotal + shipping)}</button>
    <p class="stock" style="text-align:center;margin-top:.7rem">Packed without plastic · dispatched in 2 working days</p>`;

  cartBody.querySelectorAll<HTMLButtonElement>("[data-inc]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const id = btn.dataset.inc ?? "";
      setQty(id, (cart.get(id) ?? 0) + 1);
    }),
  );
  cartBody.querySelectorAll<HTMLButtonElement>("[data-dec]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const id = btn.dataset.dec ?? "";
      setQty(id, (cart.get(id) ?? 0) - 1);
    }),
  );
  cartBody.querySelectorAll<HTMLButtonElement>("[data-remove]").forEach((btn) =>
    btn.addEventListener("click", () => setQty(btn.dataset.remove ?? "", 0)),
  );
  $("#checkout-btn").addEventListener("click", () => {
    orderPlaced = true;
    cart.clear();
    syncBadge();
    renderCart();
    announce("Order placed. Thank you — confirmation is on its way.");
  });
}

function openCart(): void {
  lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  renderCart();
  drawer.hidden = false;
  backdrop.hidden = false;
  document.body.style.overflow = "hidden";
  $<HTMLButtonElement>("#cart-close").focus();
}

function closeCart(): void {
  drawer.hidden = true;
  backdrop.hidden = true;
  document.body.style.overflow = "";
  lastFocused?.focus();
}

/* ---------- Quick view ---------- */

function openQuickView(id: string): void {
  const p = byId(id);
  qvContent.innerHTML = `
    <div class="qv-wrap">
      <button class="icon-btn qv-close" type="button" id="qv-close" aria-label="Close quick view">✕</button>
      <div class="qv-grid">
        <div class="qv-art" style="background:${p.tint}">${vesselSvg(p, false)}</div>
        <div class="qv-body">
          <p class="kicker">${p.category.slice(0, -1)} · ${p.sku}</p>
          <h2 id="qv-name">${p.name}</h2>
          <p class="product-glaze">${p.glaze} glaze</p>
          <p>${p.detail}</p>
          <div class="qv-specs">
            <span>Dimensions — ${p.dimensions}</span>
            ${p.capacity ? `<span>Capacity — ${p.capacity}</span>` : ""}
            <span>Stock — ${stockNote(p.stock)}</span>
            <span>Care — food-safe, dishwasher &amp; microwave friendly</span>
          </div>
          <p class="price">${formatINR(p.price)}</p>
          <button class="add-btn" type="button" id="qv-add" ${p.stock <= 0 ? "disabled" : ""}>
            ${p.stock <= 0 ? "Sold out" : "Add to basket"}
          </button>
        </div>
      </div>
    </div>`;
  $("#qv-close").addEventListener("click", () => quickView.close());
  $("#qv-add").addEventListener("click", () => {
    quickView.close();
    addToCart(id, true);
  });
  quickView.showModal();
  $<HTMLButtonElement>("#qv-close").focus();
}

/* ---------- Wiring ---------- */

$("#featured-art").innerHTML = vesselSvg(byId("hearth-vase"));

renderGrid();
syncBadge();
renderCart();

document.addEventListener("click", (event) => {
  const target = event.target instanceof HTMLElement ? event.target.closest<HTMLElement>("[data-add],[data-view]") : null;
  if (!target) return;
  if (target.dataset.add) addToCart(target.dataset.add);
  else if (target.dataset.view) openQuickView(target.dataset.view);
});

document.querySelectorAll<HTMLButtonElement>("[data-filter]").forEach((chip) => {
  chip.addEventListener("click", () => {
    activeFilter = (chip.dataset.filter ?? "all") as Filter;
    document.querySelectorAll<HTMLButtonElement>("[data-filter]").forEach((c) => {
      const active = c === chip;
      c.classList.toggle("is-active", active);
      c.setAttribute("aria-pressed", String(active));
    });
    renderGrid();
  });
});

$<HTMLSelectElement>("#sort-select").addEventListener("change", (event) => {
  activeSort = (event.target as HTMLSelectElement).value as SortKey;
  renderGrid();
});

$("#cart-open").addEventListener("click", openCart);
$("#cart-close").addEventListener("click", closeCart);
backdrop.addEventListener("click", closeCart);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !drawer.hidden) closeCart();
});

const menuToggle = $<HTMLButtonElement>("#menu-toggle");
const nav = $<HTMLElement>("#primary-nav");
menuToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach((link) =>
  link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  }),
);

quickView.addEventListener("click", (event) => {
  if (event.target === quickView) quickView.close();
});

$<HTMLFormElement>("#newsletter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $<HTMLInputElement>("#newsletter-email");
  const feedback = $<HTMLParagraphElement>("#newsletter-feedback");
  const value = input.value.trim();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  if (!valid) {
    feedback.textContent = "That email looks incomplete — check it and try again.";
    feedback.classList.add("error");
    input.setAttribute("aria-invalid", "true");
    input.focus();
    return;
  }
  input.removeAttribute("aria-invalid");
  feedback.classList.remove("error");
  feedback.textContent = `You are on the list, ${value}. First word when the next kiln opens.`;
  input.value = "";
});


/* ---------- Modern motion: scroll reveal + gentle tilt ---------- */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!reduceMotion && "IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }),
    { threshold: 0.12 },
  );
  document.querySelectorAll(".tile,.collection-head,.controls,.care-grid article,.kiln-letter,.footer-grid > *")
    .forEach((el, i) => { el.classList.add("reveal"); (el as HTMLElement).style.transitionDelay = `${(i % 4) * 70}ms`; io.observe(el); });
}
if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
  document.addEventListener("pointermove", (event) => {
    const card = (event.target as HTMLElement).closest<HTMLElement>(".product-card,.tile-featured");
    document.querySelectorAll<HTMLElement>(".product-card,.tile-featured").forEach((el) => { if (el !== card) el.style.transform = ""; });
    if (!card) return;
    const r = card.getBoundingClientRect();
    const x = (event.clientX - r.left) / r.width - 0.5;
    const y = (event.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(900px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-5px)`;
  });
}
