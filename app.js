document.addEventListener("DOMContentLoaded", () => {
  const plansGrid = document.getElementById("plansGrid");
  const roofCanvas = document.getElementById("roofCanvas");
  const scaleSelect = document.getElementById("scaleSelect");
  const downloadAllBtn = document.getElementById("downloadAllBtn");

  let currentScale = 1;

  const floors = [
    { id: "floor1", name: "Floor 1", topLabel: false },
    { id: "floor2", name: "Floor 2", topLabel: false },
    { id: "floor3", name: "Floor 3", topLabel: false },
    { id: "floor4", name: "Floor 4 (Top)", topLabel: true }
  ];

  // Build floor cards
  floors.forEach(f => {
    const card = document.createElement("div");
    card.className = "planCard";
    card.innerHTML = `
      <div class="planTop">
        <div>
          <div class="planTitle">${f.name}</div>
          <div class="planMeta">Balcony • Big Parlour + Guest Toilet • 3 Bedrooms (each with toilet)</div>
        </div>
        <button class="btnSecondary" data-download="${f.id}">Download SVG</button>
      </div>
      <div class="planCanvas" id="${f.id}"></div>
    `;
    plansGrid.appendChild(card);

    const canvas = card.querySelector(`#${f.id}`);
    const svg = buildFloorSVG({ topLabel: f.topLabel });
    canvas.appendChild(svg);
  });

  // Roof plan
  roofCanvas.appendChild(buildRoofSVG());

  // Zoom plans
  scaleSelect.addEventListener("change", () => {
    currentScale = Number(scaleSelect.value);
    document.querySelectorAll("svg[data-scalable='true']").forEach(svg => {
      svg.style.transform = `scale(${currentScale})`;
    });
  });

  // Download single plan
  document.body.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-download]");
    if (!btn) return;
    const id = btn.getAttribute("data-download");

    if (id === "roof") {
      downloadSVG(roofCanvas.querySelector("svg"), "Louis_Villa_Roof.svg");
      return;
    }

    const floorEl = document.getElementById(id);
    const svg = floorEl?.querySelector("svg");
    downloadSVG(svg, `Louis_Villa_${id}.svg`);
  });

  // Download all plans
  downloadAllBtn.addEventListener("click", () => {
    floors.forEach(f => {
      const svg = document.getElementById(f.id)?.querySelector("svg");
      downloadSVG(svg, `Louis_Villa_${f.id}.svg`);
    });
    downloadSVG(roofCanvas.querySelector("svg"), "Louis_Villa_Roof.svg");
  });

  // Apply initial zoom
  document.querySelectorAll("svg[data-scalable='true']").forEach(svg => {
    svg.style.transform = `scale(${currentScale})`;
  });

  // ---------- SVG Builders ----------

  function buildFloorSVG({ topLabel }) {
    const svg = svgEl("svg");
    svg.setAttribute("width", "980");
    svg.setAttribute("height", "680");
    svg.setAttribute("viewBox", "0 0 980 680");
    svg.dataset.scalable = "true";
    svg.style.transformOrigin = "top left";

    if (topLabel) {
      svg.appendChild(rect(120, 18, 740, 64, "#2e4cff", "white", 2, 10));
      svg.appendChild(text("LOUIS VILLA", 490, 62, 34, true));
    }

    // Outer wall
    svg.appendChild(rect(70, 120, 840, 520, "none", "white", 4, 12));

    // Balcony (every floor)
    svg.appendChild(rect(170, 80, 640, 70, "#2a2f45", "white", 2, 10));
    svg.appendChild(text("Balcony", 490, 125, 16, true));

    // Big Parlour
    svg.appendChild(rect(105, 185, 420, 270, "#203a7a", "white", 2, 10));
    svg.appendChild(text("Big Parlour", 315, 325, 18, true));

    // Guest toilet
    svg.appendChild(rect(545, 185, 160, 130, "#6a2f63", "white", 2, 10));
    svg.appendChild(text("Guest Toilet", 625, 260, 12, true));

    // Bedroom 3 + Toilet (upper-right)
    svg.appendChild(rect(720, 185, 170, 130, "#1a5b4a", "white", 2, 10));
    svg.appendChild(text("Bedroom 3", 805, 255, 12, true));
    svg.appendChild(rect(720, 320, 170, 95, "#6a2f63", "white", 2, 10));
    svg.appendChild(text("Toilet", 805, 378, 12, true));

    // Bedroom 1 + Toilet (bottom-left)
    svg.appendChild(rect(105, 470, 270, 160, "#1a5b4a", "white", 2, 10));
    svg.appendChild(text("Bedroom 1", 240, 560, 14, true));
    svg.appendChild(rect(380, 470, 145, 110, "#6a2f63", "white", 2, 10));
    svg.appendChild(text("Toilet", 452, 535, 12, true));

    // Bedroom 2 + Toilet (bottom-right)
    svg.appendChild(rect(545, 470, 270, 160, "#1a5b4a", "white", 2, 10));
    svg.appendChild(text("Bedroom 2", 680, 560, 14, true));
    svg.appendChild(rect(820, 470, 90, 110, "#6a2f63", "white", 2, 10));
    svg.appendChild(text("Toilet", 865, 535, 11, true));

    // Corridor hint
    svg.appendChild(rect(545, 330, 170, 110, "#2a2f45", "white", 2, 10));
    svg.appendChild(text("Corridor", 630, 392, 12, true));

    return svg;
  }

  function buildRoofSVG() {
    const svg = svgEl("svg");
    svg.setAttribute("width", "980");
    svg.setAttribute("height", "540");
    svg.setAttribute("viewBox", "0 0 980 540");
    svg.dataset.scalable = "true";
    svg.style.transformOrigin = "top left";

    svg.appendChild(rect(70, 70, 840, 400, "none", "white", 4, 14));
    svg.appendChild(text("ROOF PLAN", 490, 110, 20, true));

    svg.appendChild(rect(120, 140, 740, 260, "#1c2a55", "white", 2, 14));
    svg.appendChild(text("Open Roof / Terrace Area", 490, 280, 16, true));

    svg.appendChild(rect(220, 420, 540, 60, "#2e4cff", "white", 2, 14));
    svg.appendChild(text("LOUIS VILLA", 490, 460, 28, true));

    return svg;
  }

  // ---------- Helpers ----------

  function downloadSVG(svg, filename) {
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function svgEl(tag) {
    return document.createElementNS("http://www.w3.org/2000/svg", tag);
  }

  function rect(x, y, w, h, fill, stroke, strokeWidth, rx=0) {
    const r = svgEl("rect");
    r.setAttribute("x", x);
    r.setAttribute("y", y);
    r.setAttribute("width", w);
    r.setAttribute("height", h);
    r.setAttribute("fill", fill);
    r.setAttribute("stroke", stroke);
    r.setAttribute("stroke-width", strokeWidth);
    r.setAttribute("rx", rx);
    return r;
  }

  function text(content, x, y, size, bold) {
    const t = svgEl("text");
    t.setAttribute("x", x);
    t.setAttribute("y", y);
    t.setAttribute("text-anchor", "middle");
    t.setAttribute("fill", "white");
    t.setAttribute("font-size", String(size));
    t.setAttribute("font-weight", bold ? "800" : "400");
    t.textContent = content;
    return t;
  }
});