/* PekkaDex — shareable image cards via canvas. */
(() => {
  "use strict";
  function makeCard(title, lines) {
    const canvas = document.createElement("canvas");
    canvas.width = 1080; canvas.height = 600;
    const ctx = canvas.getContext("2d");
    const g = ctx.createLinearGradient(0,0,canvas.width,canvas.height);
    g.addColorStop(0,"#123a6b"); g.addColorStop(1,"#5c3517");
    ctx.fillStyle = g; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = "#f5b71f"; ctx.font = "bold 48px sans-serif";
    ctx.fillText(title, 60, 90);
    ctx.fillStyle = "#fff"; ctx.font = "28px sans-serif";
    let y = 160;
    lines.forEach(line => { ctx.fillText(String(line).slice(0,60), 60, y); y += 46; });
    ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.font = "22px sans-serif";
    ctx.fillText("PekkaDex — fan-made Clash companion", 60, canvas.height-40);
    return canvas;
  }
  function download(canvas, name) {
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = name || "pekka-card.png";
    a.click();
  }
  window.PDXShareCard = { makeCard, download };
})();
