// script.js - The VillaDog (final consolidado)

// ---------- Datos (productos y opciones) ----------
const data = {
  perros: [
    { nombre: "Perro Sencillo", precio: 3500 },
    { nombre: "Perro Especial", precio: 5500 },
    { nombre: "Perro Gratinado", precio: 4500 }
  ],
  hamburguesas: [
    { nombre: "Hamburguesa Sencilla", precio: 5000 },
    { nombre: "Hamburguesa Especial", precio: 7000 },
    { nombre: "Hamburguesa Gratinada", precio: 5500 },
    { nombre: "Hamburguesa Doble Carne", precio: 7000 }
  ],
  bebidas: [
    { nombre: "Gaseosa PET 400ml", precio: 3500, sabores: ["Coca-Cola","Kola Román","Quatro","Manzana","Colombiana","Uva"] },
    { nombre: "Gaseosa 1.5L", precio: 7000, sabores: ["Coca-Cola","Kola Román","Quatro","Manzana","Colombiana","Uva"] },
    { nombre: "Jugo Hit 500ml", precio: 3500, sabores: ["Piña Naranja","Tropical","Mango","Mora"] }
  ],
  agua: [
    { nombre: "Agua Pequeña", precio: 1000 }
  ]
};

// Opciones por categoría
function opcionesPorCategoria(cat) {
  if (cat === "perros") return ["Con todo","Sin ripio","Sin salsa tomate","Sin piña","Sin mostaza","Sin mayonesa","Sin cebolla","Sin queso costeño"];
  if (cat === "hamburguesas") return ["Con todo","Sin tomate","Sin lechuga","Sin cebolla","Sin salsas","Sin queso costeño"];
  return [];
}

// ---------- Elementos DOM ----------
const productsDiv = document.getElementById("products");
const catButtons = document.querySelectorAll(".cat-btn");
const cartButton = document.getElementById("cartButton");
const cartItemsDiv = document.getElementById("cart-items");
const cartCount = document.getElementById("cartCount");
const toast = document.getElementById("toast");
let carrito = [];

// ---------- Render categoría (mostrar productos) ----------
function renderCategoria(catKey) {
  productsDiv.innerHTML = ""; // limpiar
  const productos = data[catKey];
  const opcionesBase = opcionesPorCategoria(catKey);

  productos.forEach((prod, idx) => {
    const card = document.createElement("div");
    card.className = "card";

    // Opciones checkboxes (si aplica)
    let opcionesHTML = "";
    if (opcionesBase.length) {
      opcionesHTML = `<div class="options">` + opcionesBase.map((op, i) => {
        // "Con todo" por defecto marcado
        const checked = op === "Con todo" ? "checked" : "";
        return `<label><input type="checkbox" name="opt-${catKey}-${idx}" value="${op}" ${checked}> ${op}</label>`;
      }).join("<br>") + `</div>`;
    }

    // Sabores si es bebida
    let saborHTML = "";
    if (prod.sabores && prod.sabores.length) {
      saborHTML = `<div class="form-field"><label>Sabor:</label>
        <select id="sabor-${catKey}-${idx}">
          ${prod.sabores.map(s => `<option>${s}</option>`).join("")}
        </select>
      </div>`;
    }

    card.innerHTML = `
      <div class="product-title">${prod.nombre}</div>
      <div class="price">$ ${prod.precio.toLocaleString()}</div>
      ${opcionesHTML}
      ${saborHTML}
      <button class="add-btn" data-cat="${catKey}" data-index="${idx}">Agregar</button>
    `;
    productsDiv.appendChild(card);

    // Lógica de "Con todo" <-> otras opciones
    const checkboxes = card.querySelectorAll(`input[name='opt-${catKey}-${idx}']`);
    if (checkboxes.length) {
      checkboxes.forEach(cb => {
        cb.addEventListener("change", () => {
          if (cb.value === "Con todo" && cb.checked) {
            checkboxes.forEach(o => { if (o.value !== "Con todo") o.checked = false; });
          } else if (cb.checked) {
            checkboxes.forEach(o => { if (o.value === "Con todo") o.checked = false; });
          }
        });
      });
    }
  });

  // Agregar comportamiento a botones "Agregar"
  const addBtns = productsDiv.querySelectorAll(".add-btn");
  addBtns.forEach(btn => btn.addEventListener("click", (e) => {
    const cat = e.currentTarget.dataset.cat;
    const index = Number(e.currentTarget.dataset.index);
    agregarAlCarrito(cat, index);
  }));
}

// ---------- Agregar al carrito ----------
function agregarAlCarrito(cat, idx) {
  const prod = data[cat][idx];
  // opciones seleccionadas
  const sel = Array.from(document.querySelectorAll(`input[name='opt-${cat}-${idx}']:checked`)).map(i => i.value);
  const opciones = sel.includes("Con todo") ? ["Con todo"] : sel;

  // sabor si aplica
  const saborSel = document.getElementById(`sabor-${cat}-${idx}`);
  const sabor = saborSel ? saborSel.value : null;

  carrito.push({ nombre: prod.nombre, precio: prod.precio, opciones, sabor, categoria: cat });
  renderCarrito();
  showToast("✅ Producto agregado al carrito");
}

// ---------- Render carrito ----------
function renderCarrito() {
  if (!cartItemsDiv) return;
  if (carrito.length === 0) {
    cartItemsDiv.innerHTML = "Carrito vacío";
    cartCount.innerText = "0";
    return;
  }
  let total = 0;
  const html = carrito.map((it, i) => {
    total += it.precio;
    const ops = it.opciones.length ? it.opciones.join(", ") : "—";
    const sabor = it.sabor ? `<br>· Sabor: ${it.sabor}` : "";
    return `<div><strong>${i+1}. ${it.nombre}</strong> - $${it.precio.toLocaleString()}<br><small>· Opciones: ${ops}${sabor}</small></div><hr>`;
  }).join("");
  cartItemsDiv.innerHTML = html + `<strong>Subtotal: $${total.toLocaleString()}</strong>`;
  cartCount.innerText = carrito.length.toString();
}

// ---------- Toast (notificación agregada) ----------
let toastTimer = null;
function showToast(text) {
  if (!toast) return;
  toast.innerText = text;
  toast.style.opacity = "1";
  toast.style.transform = "translateX(-50%) translateY(0)";
  toast.style.pointerEvents = "auto";
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.pointerEvents = "none";
  }, 1800);
}

// ---------- Enviar pedido por WhatsApp ----------
document.getElementById("checkout").addEventListener("click", () => {
  const nombre = document.getElementById("cust-name").value.trim();
  const direccion = document.getElementById("cust-address").value.trim();
  const telefono = document.getElementById("cust-phone").value.trim();
  const metodo = document.getElementById("pay-method").value;

  if (!nombre || !direccion || !telefono) {
    alert("Por favor completa nombre, dirección y teléfono.");
    return;
  }
  if (carrito.length === 0) {
    alert("Tu carrito está vacío.");
    return;
  }

  const resumen = carrito.map((it, i) => {
    const ops = it.opciones.length ? it.opciones.join(", ") : "—";
    const sabor = it.sabor ? `\n  · Sabor: ${it.sabor}` : "";
    return `${i+1} x ${it.nombre} - $${it.precio.toLocaleString()}\n  · Opciones: ${ops}${sabor}`;
  }).join("\n\n");

  const total = carrito.reduce((s, it) => s + it.precio, 0);
  const mensaje = `Hola The VillaDog 🍔🌭, quiero hacer el siguiente pedido:\n\n${resumen}\n\nSubtotal: $${total.toLocaleString()}\nPago: ${metodo}\nNombre: ${nombre}\nDirección: ${direccion}\nTeléfono: ${telefono}\n\nGracias por tu pedido 🍔❤️ — The VillaDog.`;
  const url = `https://wa.me/573192882195?text=${encodeURIComponent(mensaje)}`;
  window.open(url, "_blank");
});

// ---------- Scroll al carrito (botón flotante) ----------
if (cartButton) {
  cartButton.addEventListener("click", () => {
    if (!cartItemsDiv) return;
    cartItemsDiv.scrollIntoView({ behavior: "smooth", block: "center" });
    cartItemsDiv.style.boxShadow = "0 0 12px #b86b00";
    cartItemsDiv.style.transition = "box-shadow 0.3s ease-in-out";
    setTimeout(() => cartItemsDiv.style.boxShadow = "none", 700);
  });
}

// ---------- Manejo botones de categoría ----------
catButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    const cat = btn.dataset.cat;
    renderCategoria(cat);
    // scrollear suavemente al contenedor de productos
    productsDiv.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

// ---------- Inicializar con 'Perros' visible por defecto ----------
renderCategoria("perros");
renderCarrito();