(() => {
  const $ = (id) => document.getElementById(id);
  const modelButtons = [...document.querySelectorAll(".model-option")];
  const lightButtons = [...document.querySelectorAll(".choice")];
  const mirror = $("mirror-preview");
  const canvas = $("wall-canvas");
  const photoInput = $("wall-upload");
  const photo = $("wall-photo");
  const placeholder = $("wall-placeholder");
  const scaleInput = $("mirror-size");
  const zoomValue = $("zoom-value");
  const widthInput = $("width-cm");
  const heightInput = $("height-cm");
  const sensor = $("sensor");
  const edge = $("edge");
  const delivery = $("delivery");
  const installation = $("installation");
  const totalEl = $("total-price");
  const waLink = $("send-whatsapp");
  const formalOrder = $("formal-order");

  // Precios de referencia iniciales. Deben validarse con la hoja de costos DYLUX.
  const extras = { delivery: null, installation: null, edge: null };
  const state = {
    model: "Redondo Aura", base: 350,
    light: "Cálida (3000K)", sensor: "Botón táctil simple",
    width: 80, height: 80, total: 350, scale: 1
  };
  let offsetX = 0, offsetY = 0, dragging = false, startX = 0, startY = 0;

  function updateMirrorPosition() {
    mirror.style.transform = `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px)) scale(${state.scale})`;
    zoomValue.textContent = `${Math.round(state.scale * 100)}%`;
  }

  photoInput.addEventListener("change", (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { alert("Selecciona un archivo de imagen válido."); return; }
    const reader = new FileReader();
    reader.onload = (e) => { photo.src = e.target.result; photo.hidden = false; placeholder.hidden = true; };
    reader.readAsDataURL(file);
  });

  mirror.addEventListener("pointerdown", (event) => {
    dragging = true;
    mirror.setPointerCapture(event.pointerId);
    startX = event.clientX - offsetX;
    startY = event.clientY - offsetY;
  });
  mirror.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    offsetX = event.clientX - startX;
    offsetY = event.clientY - startY;
    updateMirrorPosition();
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(type => mirror.addEventListener(type, () => dragging = false));
  scaleInput.addEventListener("input", () => { state.scale = Number(scaleInput.value); updateMirrorPosition(); });
  $("reset-position").addEventListener("click", () => { offsetX = 0; offsetY = 0; state.scale = 1; scaleInput.value = "1"; updateMirrorPosition(); });

  function chooseModel(button) {
    modelButtons.forEach(b => b.classList.toggle("selected", b === button));
    state.model = button.dataset.name;
    state.base = Number(button.dataset.price);
    mirror.classList.remove("shape-round", "shape-rect", "shape-oval", "shape-capsule");
    const shape = { redondo: "shape-round", rectangular: "shape-rect", ovalado: "shape-oval", capsula: "shape-capsule" }[button.dataset.model];
    mirror.classList.add(shape);
    calculate();
  }
  modelButtons.forEach(button => button.addEventListener("click", () => chooseModel(button)));
  lightButtons.forEach(button => button.addEventListener("click", () => {
    lightButtons.forEach(b => b.classList.toggle("selected", b === button));
    mirror.classList.remove("light-warm", "light-neutral", "light-cool");
    mirror.classList.add(`light-${button.dataset.light}`);
    state.light = button.dataset.name;
    calculate();
  }));

  function calculate() {
    state.width = Math.max(30, Math.min(250, Number(widthInput.value) || 80));
    state.height = Math.max(30, Math.min(250, Number(heightInput.value) || 80));
    // Ajuste de tamaño referencial: solo incrementa por encima de 80 x 80 cm.
    const areaExtra = Math.max(0, state.width * state.height - 6400) * 0.035;
    const sensorExtra = Number(sensor.value) || 0;
    state.sensor = sensor.options[sensor.selectedIndex].dataset.name;
    state.total = Math.round(state.base + areaExtra + sensorExtra);
    totalEl.textContent = `${state.total} Bs`;
    const notes = [];
    if (edge.selectedIndex === 1) notes.push("borde engomado");
    if (delivery.checked) notes.push("traslado por cotizar");
    if (installation.checked) notes.push("instalación por cotizar");
    $("price-note").textContent = notes.length ? "Estimado; " + notes.join(", ") : "Precio referencial";
    updateWhatsApp();
  }

  function buildMessage() {
    return [
      "Hola DYLUX, quisiera consultar por esta configuración de espejo LED:",
      `Modelo: ${state.model}`,
      `Medidas: ${state.width} x ${state.height} cm`,
      `Iluminación: ${state.light}`,
      `Sensor: ${state.sensor}`,
      `Borde: ${edge.options[edge.selectedIndex].text}`,
      `Traslado: ${delivery.checked ? "Sí, cotizar" : "No"}`,
      `Instalación: ${installation.checked ? "Sí, cotizar" : "No"}`,
      `Precio referencial: ${state.total} Bs`,
      "¿Podrían confirmarme el precio final y disponibilidad?"
    ].join("\n");
  }
  function updateWhatsApp() {
    waLink.href = `https://wa.me/59168544277?text=${encodeURIComponent(buildMessage())}`;
  }

const FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSckaLapn86Bzl_XJ5b6tUrjwNJMfsM4YOHS356ZsPyW05Mrdw/viewform?usp=pp_url";

function buildGoogleFormUrl() {
  const params = new URLSearchParams();

  params.set("entry.1597853979", state.model);
  params.set("entry.1505620329", String(state.width));
  params.set("entry.1597625023", String(state.height));
  params.set("entry.207630698", state.light);
  params.set("entry.720497179", state.sensor);

  params.set(
    "entry.934915539",
    edge.selectedIndex === 0 ? "Borde pulido" : "Borde engomado"
  );

  params.set("entry.349183038", delivery.checked ? "Sí" : "No");
  params.set("entry.1170621095", installation.checked ? "Sí" : "No");
  params.set("entry.605906279", String(state.total));

  return `${FORM_URL}&${params.toString()}`;
}

formalOrder.addEventListener("click", () => {
  formalOrder.href = buildGoogleFormUrl();
});

  [widthInput, heightInput, sensor, edge, delivery, installation].forEach(el => el.addEventListener("input", calculate));
  [edge, delivery, installation].forEach(el => el.addEventListener("change", calculate));

  const params = new URLSearchParams(location.search);
  const modelParam = params.get("modelo");
  if (modelParam) {
    const match = modelButtons.find(b => b.dataset.model === modelParam);
    if (match) chooseModel(match);
  }
  calculate();
  updateMirrorPosition();

  $("download-pdf").addEventListener("click", () => {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      alert("No se pudo cargar el generador PDF. Revisa tu conexión a internet e inténtalo nuevamente.");
      return;
    }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.setFillColor(48, 43, 36); doc.rect(0, 0, 210, 39, "F");
    doc.setTextColor(237, 207, 159); doc.setFont("helvetica", "bold"); doc.setFontSize(22); doc.text("DYLUX", 18, 19);
    doc.setTextColor(255,255,255); doc.setFont("helvetica","normal"); doc.setFontSize(10); doc.text("Cotizacion referencial de espejo LED personalizado",18,29);
    doc.setTextColor(50,45,38); doc.setFontSize(10); doc.text(`Fecha: ${new Date().toLocaleDateString("es-BO")}`,18,52);
    doc.setFontSize(15); doc.setFont("helvetica","bold"); doc.text("Detalle de configuracion",18,68);
    doc.setFont("helvetica","normal"); doc.setFontSize(11);
    const lines = [
      `Modelo: ${state.model}`,
      `Medidas: ${state.width} x ${state.height} cm`,
      `Iluminacion: ${state.light}`,
      `Sensor: ${state.sensor}`,
      `Acabado: ${edge.options[edge.selectedIndex].text}`,
      `Traslado: ${delivery.checked ? "Solicitado (precio por confirmar)" : "No solicitado"}`,
      `Instalacion: ${installation.checked ? "Solicitada (precio por confirmar)" : "No solicitada"}`
    ];
    let y = 83; lines.forEach(line => { doc.text(line, 20, y); y += 10; });
    doc.setFillColor(245,239,229); doc.roundedRect(18, y+4, 174, 23, 3, 3, "F");
    doc.setFont("helvetica","bold"); doc.setFontSize(14); doc.text(`PRECIO REFERENCIAL: ${state.total} Bs`,25,y+19);
    doc.setFont("helvetica","normal"); doc.setFontSize(9); doc.setTextColor(110,100,88);
    doc.text("El precio final de acabados, traslado e instalacion debe ser confirmado por DYLUX.",18,270);
    doc.text("Esta cotizacion no constituye una orden de compra.",18,276);
    doc.save(`DYLUX-cotizacion-${state.model.toLowerCase().replaceAll(" ","-")}.pdf`);
  });
})();