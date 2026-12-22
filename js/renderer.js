/* =====================================================
   ANGRY MOM SIMULATOR - 2.5D Cartoon House Renderer
   ===================================================== */
window.AMS = window.AMS || {};

AMS.Renderer = (function () {
  const INK = "#23192d";
  let floorCache = null;

  function buildFloorCache() {
    const W = AMS.CONFIG.WORLD_W;
    const H = AMS.CONFIG.WORLD_H;
    const off = document.createElement("canvas");
    off.width = W;
    off.height = H;
    const c = off.getContext("2d");

    // Outer lawn
    c.fillStyle = "#4d8c42";
    c.fillRect(0, 0, W, H);
    // Subtle lawn stripes
    for (let x = 0; x < W; x += 80) {
      c.fillStyle = "rgba(255,255,255,0.045)";
      c.fillRect(x, 0, 40, H);
    }

    // Room floors
    for (const r of AMS.World.rooms) {
      c.save();
      c.beginPath();
      c.rect(r.x, r.y, r.w, r.h);
      c.clip();

      if (r.floor === "carpet") {
        // Warm cozy peach-cream bedroom carpet
        c.fillStyle = "#f4dfc6";
        c.fillRect(r.x, r.y, r.w, r.h);
        c.fillStyle = "rgba(180, 120, 75, 0.08)";
        for (let y = r.y; y < r.y + r.h; y += 24) {
          for (let x = r.x; x < r.x + r.w; x += 24) {
            if (((x + y) / 24) % 2 === 0) c.fillRect(x, y, 24, 24);
          }
        }
      } else if (r.floor === "tile") {
        // Classic checkerboard kitchen tile
        const ts = 40;
        for (let y = r.y; y < r.y + r.h; y += ts) {
          for (let x = r.x; x < r.x + r.w; x += ts) {
            const alt = (Math.floor((x - r.x) / ts) + Math.floor((y - r.y) / ts)) % 2 === 0;
            c.fillStyle = alt ? "#fff7e8" : "#e5d4b8";
            c.fillRect(x, y, ts, ts);
          }
        }
      } else if (r.floor === "wood") {
        // Warm hardwood planks for living room
        c.fillStyle = "#d99d66";
        c.fillRect(r.x, r.y, r.w, r.h);
        for (let y = r.y; y < r.y + r.h; y += 28) {
          c.fillStyle = (Math.floor((y - r.y) / 28) % 2 === 0) ? "rgba(255,255,255,0.06)" : "rgba(80,40,10,0.06)";
          c.fillRect(r.x, y, r.w, 28);
          c.strokeStyle = "rgba(90,50,20,0.22)";
          c.lineWidth = 1.5;
          c.beginPath();
          c.moveTo(r.x, y);
          c.lineTo(r.x + r.w, y);
          c.stroke();
        }
      } else if (r.floor === "aqua") {
        // Fresh bathroom mosaic tiles
        const ts = 30;
        for (let y = r.y; y < r.y + r.h; y += ts) {
          for (let x = r.x; x < r.x + r.w; x += ts) {
            const alt = (Math.floor((x - r.x) / ts) + Math.floor((y - r.y) / ts)) % 2 === 0;
            c.fillStyle = alt ? "#cff5f0" : "#b2ebe3";
            c.fillRect(x, y, ts, ts);
            c.strokeStyle = "rgba(255,255,255,0.5)";
            c.strokeRect(x, y, ts, ts);
          }
        }
      } else if (r.floor === "grass") {
        // Lush sunny backyard grass
        c.fillStyle = "#76c459";
        c.fillRect(r.x, r.y, r.w, r.h);
        for (let i = 0; i < 65; i++) {
          const gx = r.x + 20 + (i * 83) % (r.w - 40);
          const gy = r.y + 20 + (i * 127) % (r.h - 40);
          c.fillStyle = "#5ea844";
          c.beginPath();
          c.arc(gx, gy, 4 + (i % 3), 0, Math.PI * 2);
          c.fill();
        }
        // Cute stepping stones from patio to living room door & dance mat
        const stones = [
          [310, 610], [310, 665], [320, 720], [340, 775],
          [400, 725], [465, 725], [535, 725], [600, 725]
        ];
        stones.forEach(([sx, sy]) => {
          c.fillStyle = "#d9d2c5";
          c.strokeStyle = "#8a8174";
          c.lineWidth = 2;
          c.beginPath();
          c.ellipse(sx, sy, 22, 14, 0.1, 0, Math.PI * 2);
          c.fill();
          c.stroke();
        });
      }

      // Soft inner room label painted like cute subtle blueprint
      c.font = "900 18px 'Trebuchet MS', sans-serif";
      c.fillStyle = r.floor === "grass" ? "rgba(35,65,25,0.28)" : "rgba(65,45,35,0.22)";
      c.textAlign = "right";
      c.fillText(r.name.toUpperCase(), r.x + r.w - 18, r.y + r.h - 14);
      c.restore();
    }

    // Sunlight shafts from windows
    c.save();
    c.fillStyle = "rgba(255, 248, 196, 0.18)";
    for (const w of AMS.World.windows) {
      c.beginPath();
      if (w.dir === "south") {
        c.moveTo(w.x, w.y + 12);
        c.lineTo(w.x + w.w, w.y + 12);
        c.lineTo(w.x + w.w + 35, w.y + 165);
        c.lineTo(w.x - 15, w.y + 165);
      } else {
        c.moveTo(w.x, w.y);
        c.lineTo(w.x + w.w, w.y);
        c.lineTo(w.x + w.w + 20, w.y - 120);
        c.lineTo(w.x - 20, w.y - 120);
      }
      c.closePath();
      c.fill();
    }
    c.restore();

    floorCache = off;
  }

  function drawWalls(ctx) {
    for (const w of AMS.World.walls) {
      // Soft drop shadow
      ctx.fillStyle = "rgba(30, 18, 40, 0.22)";
      ctx.fillRect(w.x + 5, w.y + 6, w.w, w.h);

      if (w.kind === "fence") {
        ctx.fillStyle = "#c88d55";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.fillRect(w.x, w.y, w.w, w.h);
        ctx.strokeRect(w.x, w.y, w.w, w.h);
        // Fence posts
        ctx.fillStyle = "#e0a96d";
        if (w.w > w.h) {
          for (let x = w.x; x < w.x + w.w; x += 48) {
            ctx.fillRect(x, w.y - 2, 12, w.h + 4);
            ctx.strokeRect(x, w.y - 2, 12, w.h + 4);
          }
        } else {
          for (let y = w.y; y < w.y + w.h; y += 48) {
            ctx.fillRect(w.x - 2, y, w.w + 4, 12);
            ctx.strokeRect(w.x - 2, y, w.w + 4, 12);
          }
        }
      } else {
        // Thick 2.5D extruded cartoon wall
        ctx.fillStyle = "#4d3e5a";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.fillRect(w.x, w.y, w.w, w.h);
        ctx.strokeRect(w.x, w.y, w.w, w.h);
        // Top highlight trim
        ctx.fillStyle = "#6c587c";
        ctx.fillRect(w.x + 3, w.y + 3, Math.max(0, w.w - 6), Math.min(6, w.h - 6));
      }
    }

    // Window glass strips
    for (const win of AMS.World.windows) {
      ctx.fillStyle = "#9be2ff";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.fillRect(win.x, win.y, win.w, win.h);
      ctx.strokeRect(win.x, win.y, win.w, win.h);
    }
  }

  function drawFurnitureItem(ctx, f, state, time) {
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;

    if (f.solid) {
      // Soft grounding shadow
      ctx.fillStyle = "rgba(25, 14, 34, 0.2)";
      ctx.beginPath();
      ctx.roundRect(f.x + 5, f.y + 6, f.w, f.h, 8);
      ctx.fill();
    }

    switch (f.type) {
      case "rug": {
        ctx.fillStyle = f.color || "#e0b0ff";
        ctx.strokeStyle = "rgba(35,25,45,0.35)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(f.x, f.y, f.w, f.h, 14);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255,0.5)";
        ctx.beginPath();
        ctx.roundRect(f.x + 12, f.y + 12, f.w - 24, f.h - 24, 8);
        ctx.stroke();
        break;
      }
      case "patio": {
        ctx.fillStyle = "#c98e5b";
        ctx.beginPath();
        ctx.roundRect(f.x, f.y, f.w, f.h, 6);
        ctx.fill();
        ctx.stroke();
        for (let y = f.y + 18; y < f.y + f.h; y += 18) {
          ctx.beginPath();
          ctx.moveTo(f.x, y);
          ctx.lineTo(f.x + f.w, y);
          ctx.stroke();
        }
        break;
      }
      case "bed": {
        // Wooden frame
        ctx.fillStyle = "#9c6644";
        ctx.beginPath();
        ctx.roundRect(f.x, f.y, f.w, f.h, 10);
        ctx.fill();
        ctx.stroke();
        // Mattress
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.roundRect(f.x + 8, f.y + 10, f.w - 16, f.h - 18, 8);
        ctx.fill();
        ctx.stroke();
        // Pillows
        ctx.fillStyle = "#e6f2ff";
        ctx.beginPath();
        ctx.roundRect(f.x + 16, f.y + 18, 52, 34, 8);
        ctx.roundRect(f.x + 80, f.y + 18, 52, 34, 8);
        ctx.fill();
        ctx.stroke();
        // Colorful blanket
        ctx.fillStyle = "#5c7cfa";
        ctx.beginPath();
        ctx.roundRect(f.x + 8, f.y + 68, f.w - 16, f.h - 76, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#8ce99a";
        ctx.fillRect(f.x + 10, f.y + 68, f.w - 20, 14);
        break;
      }
      case "nightstand": {
        ctx.fillStyle = "#b07d52";
        ctx.beginPath();
        ctx.roundRect(f.x, f.y, f.w, f.h, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffe066";
        ctx.beginPath();
        ctx.arc(f.x + f.w / 2, f.y + f.h / 2, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "gaming_desk": {
        ctx.fillStyle = "#495057";
        ctx.beginPath();
        ctx.roundRect(f.x, f.y, f.w, f.h, 8);
        ctx.fill();
        ctx.stroke();
        // Glowing dual monitor!
        const flicker = Math.sin(time * 8) * 15;
        ctx.fillStyle = state.gamingActive ? `hsl(${(time * 90) % 360}, 90%, 60%)` : `rgb(${40 + flicker}, 120, 220)`;
        ctx.beginPath();
        ctx.roundRect(f.x + 36, f.y + 10, 108, 22, 4);
        ctx.fill();
        ctx.stroke();
        // Keyboard & RGB mouse
        ctx.fillStyle = "#212529";
        ctx.fillRect(f.x + 52, f.y + 42, 68, 16);
        ctx.fillStyle = "#ff4d6d";
        ctx.beginPath();
        ctx.arc(f.x + 138, f.y + 50, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "wardrobe": {
        ctx.fillStyle = "#8d5524";
        ctx.beginPath();
        ctx.roundRect(f.x, f.y, f.w, f.h, 8);
        ctx.fill();
        ctx.stroke();
        // Doors line
        ctx.beginPath();
        ctx.moveTo(f.x + f.w / 2, f.y + 4);
        ctx.lineTo(f.x + f.w / 2, f.y + f.h - 4);
        ctx.stroke();
        // Knobs
        ctx.fillStyle = "#ffd24c";
        ctx.beginPath();
        ctx.arc(f.x + f.w / 2 - 10, f.y + f.h - 18, 4.5, 0, Math.PI * 2);
        ctx.arc(f.x + f.w / 2 + 10, f.y + f.h - 18, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Little hide label
        ctx.font = "900 10px 'Trebuchet MS', sans-serif";
        ctx.fillStyle = "#ffe8b6";
        ctx.textAlign = "center";
        ctx.fillText("HIDE", f.x + f.w / 2, f.y + 22);
        break;
      }
      case "laundry_basket": {
        ctx.fillStyle = "#74c0fc";
        ctx.beginPath();
        ctx.roundRect(f.x, f.y, f.w, f.h, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffd8e4";
        ctx.beginPath();
        ctx.arc(f.x + 24, f.y + 28, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fff3bf";
        ctx.beginPath();
        ctx.arc(f.x + 42, f.y + 34, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "fridge": {
        ctx.fillStyle = "#e8f7ff";
        ctx.beginPath();
        ctx.roundRect(f.x, f.y, f.w, f.h, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffd24c";
        ctx.fillRect(f.x + 12, f.y + 14, 18, 14);
        ctx.fillStyle = "#ff6b6b";
        ctx.fillRect(f.x + 42, f.y + 18, 14, 14);
        ctx.fillStyle = "#adb5bd";
        ctx.fillRect(f.x + f.w - 14, f.y + f.h - 22, 6, 16);
        ctx.font = "900 9px 'Trebuchet MS', sans-serif";
        ctx.fillStyle = "#1971c2";
        ctx.textAlign = "center";
        ctx.fillText("SNACKS", f.x + f.w / 2, f.y + f.h - 10);
        break;
      }
      case "cupboard": {
        ctx.fillStyle = "#d4a373";
        ctx.beginPath();
        ctx.roundRect(f.x, f.y, f.w, f.h, 6);
        ctx.fill();
        ctx.stroke();
        ctx.font = "900 9px 'Trebuchet MS', sans-serif";
        ctx.fillStyle = "#4a2c0a";
        ctx.textAlign = "center";
        ctx.fillText("BISCUITS", f.x + f.w / 2, f.y + 36);
        break;
      }
      case "counter":
      case "sink": {
        ctx.fillStyle = "#f1e9d2";
        ctx.beginPath();
        ctx.roundRect(f.x, f.y, f.w, f.h, 6);
        ctx.fill();
        ctx.stroke();
        if (f.type === "sink") {
          ctx.fillStyle = "#74c0fc";
          ctx.beginPath();
          ctx.roundRect(f.x + 16, f.y + 14, f.w - 32, f.h - 26, 6);
          ctx.fill();
          ctx.stroke();
          // Faucet
          ctx.fillStyle = "#ced4da";
          ctx.beginPath();
          ctx.roundRect(f.x + f.w / 2 - 5, f.y + 4, 10, 22, 4);
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case "stove": {
        ctx.fillStyle = "#dee2e6";
        ctx.beginPath();
        ctx.roundRect(f.x, f.y, f.w, f.h, 6);
        ctx.fill();
        ctx.stroke();
        // Burners
        ctx.fillStyle = "#343a40";
        [[26, 20], [74, 20], [26, 46], [74, 46]].forEach(([bx, by]) => {
          ctx.beginPath();
          ctx.arc(f.x + bx, f.y + by, 10, 0, Math.PI * 2);
          ctx.fill();
        });
        break;
      }
      case "trash_can": {
        ctx.fillStyle = "#6c757d";
        ctx.beginPath();
        ctx.roundRect(f.x + 4, f.y + 4, f.w - 8, f.h - 8, 14);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#2b2d42";
        ctx.beginPath();
        ctx.arc(f.x + f.w / 2, f.y + f.h / 2, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "broom_stand": {
        ctx.fillStyle = "#ffe8cc";
        ctx.beginPath();
        ctx.roundRect(f.x, f.y, f.w, f.h, 10);
        ctx.fill();
        ctx.stroke();
        ctx.font = "26px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("🧹", f.x + f.w / 2, f.y + 36);
        break;
      }
      case "table": {
        ctx.fillStyle = "#a47148";
        ctx.beginPath();
        ctx.roundRect(f.x, f.y, f.w, f.h, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fff8eb";
        ctx.beginPath();
        ctx.roundRect(f.x + 18, f.y + 18, f.w - 36, f.h - 36, 6);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "sofa": {
        ctx.fillStyle = "#e76f51";
        ctx.beginPath();
        ctx.roundRect(f.x, f.y, f.w, f.h, 14);
        ctx.fill();
        ctx.stroke();
        // Backrest
        ctx.fillStyle = "#d15a3f";
        ctx.beginPath();
        ctx.roundRect(f.x + 8, f.y + 4, f.w - 16, 22, 8);
        ctx.fill();
        ctx.stroke();
        // Cushions
        ctx.fillStyle = "#f4a261";
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.roundRect(f.x + 12 + i * 62, f.y + 30, 56, 36, 8);
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case "coffee_table": {
        ctx.fillStyle = "#bc6c25";
        ctx.beginPath();
        ctx.roundRect(f.x, f.y, f.w, f.h, 8);
        ctx.fill();
        ctx.stroke();
        // Breakable Vase on top!
        if (!state.vaseBroken) {
          ctx.fillStyle = "#3a86ff";
          ctx.beginPath();
          ctx.ellipse(f.x + f.w / 2, f.y + f.h / 2, 13, 13, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          // Tiny yellow flowers in vase
          ctx.fillStyle = "#ffbe0b";
          ctx.beginPath();
          ctx.arc(f.x + f.w / 2 - 4, f.y + f.h / 2 - 4, 4, 0, Math.PI * 2);
          ctx.arc(f.x + f.w / 2 + 5, f.y + f.h / 2 - 2, 4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Broken ceramic shards!
          ctx.fillStyle = "#74c0fc";
          for (let i = 0; i < 5; i++) {
            const sx = f.x + f.w / 2 + Math.cos(i * 1.3) * 16;
            const sy = f.y + f.h / 2 + Math.sin(i * 1.3) * 10;
            ctx.beginPath();
            ctx.moveTo(sx, sy - 4);
            ctx.lineTo(sx + 6, sy + 2);
            ctx.lineTo(sx - 4, sy + 4);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
        }
        break;
      }
      case "tv_stand": {
        ctx.fillStyle = "#3d405b";
        ctx.beginPath();
        ctx.roundRect(f.x, f.y, f.w, f.h, 8);
        ctx.fill();
        ctx.stroke();
        // TV screen
        const on = state.tvOn;
        ctx.fillStyle = on ? `hsl(${190 + Math.sin(time * 9) * 35}, 95%, 64%)` : "#1b1d26";
        ctx.beginPath();
        ctx.roundRect(f.x + 18, f.y + 8, f.w - 36, 22, 4);
        ctx.fill();
        ctx.stroke();
        if (on) {
          // Glowing cone shining onto the sofa!
          ctx.save();
          const grad = ctx.createRadialGradient(
            f.x + f.w / 2, f.y - 10, 10,
            f.x + f.w / 2, f.y - 90, 150
          );
          grad.addColorStop(0, "rgba(100, 220, 255, 0.35)");
          grad.addColorStop(1, "rgba(100, 220, 255, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(f.x + 18, f.y + 8);
          ctx.lineTo(f.x + f.w - 18, f.y + 8);
          ctx.lineTo(f.x + f.w + 45, f.y - 140);
          ctx.lineTo(f.x - 45, f.y - 140);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
          ctx.font = "900 10px 'Trebuchet MS', sans-serif";
          ctx.fillStyle = "#fff";
          ctx.textAlign = "center";
          ctx.fillText("MOVIE ON", f.x + f.w / 2, f.y + 46);
        } else {
          ctx.font = "900 10px 'Trebuchet MS', sans-serif";
          ctx.fillStyle = "#adb5bd";
          ctx.textAlign = "center";
          ctx.fillText("TV OFF", f.x + f.w / 2, f.y + 46);
        }
        break;
      }
      case "bookshelf": {
        ctx.fillStyle = "#7f4f24";
        ctx.beginPath();
        ctx.roundRect(f.x, f.y, f.w, f.h, 6);
        ctx.fill();
        ctx.stroke();
        const colors = ["#ff595e", "#ffca3a", "#8ac926", "#1982c4", "#6a4c93"];
        for (let y = f.y + 12; y < f.y + f.h - 14; y += 16) {
          ctx.fillStyle = colors[Math.floor(y) % colors.length];
          ctx.fillRect(f.x + 8, y, f.w - 16, 11);
          ctx.strokeRect(f.x + 8, y, f.w - 16, 11);
        }
        break;
      }
      case "toy_box": {
        ctx.fillStyle = "#ffbe0b";
        ctx.beginPath();
        ctx.roundRect(f.x, f.y, f.w, f.h, 10);
        ctx.fill();
        ctx.stroke();
        ctx.font = "22px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("🧸", f.x + f.w / 2, f.y + 39);
        break;
      }
      case "plant_pot": {
        ctx.fillStyle = "#d96b43";
        ctx.beginPath();
        ctx.arc(f.x + f.w / 2, f.y + f.h / 2, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#40916c";
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + Math.sin(time * 2) * 0.05;
          ctx.beginPath();
          ctx.ellipse(f.x + f.w / 2 + Math.cos(a) * 14, f.y + f.h / 2 + Math.sin(a) * 14, 11, 6, a, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case "bathtub": {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.roundRect(f.x, f.y, f.w, f.h, 22);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#90e0ef";
        ctx.beginPath();
        ctx.roundRect(f.x + 14, f.y + 14, f.w - 28, f.h - 28, 16);
        ctx.fill();
        ctx.stroke();
        // Cute wavy shower curtain line
        ctx.strokeStyle = "#ff85a1";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(f.x + 18, f.y + 10);
        for (let x = f.x + 18; x <= f.x + f.w - 18; x += 20) {
          ctx.lineTo(x, f.y + 10 + ((x % 40 === 0) ? 5 : -3));
        }
        ctx.stroke();
        ctx.font = "900 10px 'Trebuchet MS', sans-serif";
        ctx.fillStyle = "#0077b6";
        ctx.textAlign = "center";
        ctx.fillText("CURTAIN • HIDE", f.x + f.w / 2, f.y + f.h / 2 + 4);
        break;
      }
      case "toilet": {
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.roundRect(f.x + 6, f.y + 2, f.w - 12, 24, 6);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(f.x + f.w / 2, f.y + 44, 21, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "bath_sink": {
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.roundRect(f.x, f.y, f.w, f.h, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#caf0f8";
        ctx.beginPath();
        ctx.ellipse(f.x + f.w / 2 - 4, f.y + f.h / 2, 18, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "bush": {
        const sway = Math.sin(time * 2 + f.x) * 2;
        ctx.fillStyle = "#2d6a4f";
        ctx.beginPath();
        ctx.ellipse(f.x + f.w / 2, f.y + f.h / 2, f.w / 2, f.h / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#52b788";
        ctx.beginPath();
        ctx.arc(f.x + f.w * 0.32 + sway, f.y + f.h * 0.38, f.h * 0.32, 0, Math.PI * 2);
        ctx.arc(f.x + f.w * 0.66 - sway, f.y + f.h * 0.42, f.h * 0.3, 0, Math.PI * 2);
        ctx.arc(f.x + f.w * 0.5, f.y + f.h * 0.62, f.h * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ff4d6d";
        ctx.beginPath();
        ctx.arc(f.x + 28, f.y + 34, 4, 0, Math.PI * 2);
        ctx.arc(f.x + f.w - 30, f.y + 52, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = "900 10px 'Trebuchet MS', sans-serif";
        ctx.fillStyle = "#eafff1";
        ctx.textAlign = "center";
        ctx.fillText("HIDE", f.x + f.w / 2, f.y + f.h / 2 + 4);
        break;
      }
      case "flower_bed": {
        ctx.fillStyle = "#7f4f24";
        ctx.beginPath();
        ctx.roundRect(f.x, f.y, f.w, f.h, 12);
        ctx.fill();
        ctx.stroke();
        const cols = ["#ff595e", "#ffca3a", "#ff8fab", "#c77dff"];
        for (let i = 0; i < 4; i++) {
          const fx = f.x + 22 + i * 31;
          const fy = f.y + f.h / 2;
          ctx.fillStyle = cols[i % cols.length];
          ctx.beginPath();
          ctx.arc(fx, fy, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#fff3b0";
          ctx.beginPath();
          ctx.arc(fx, fy, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "garden_bin": {
        ctx.fillStyle = "#38b000";
        ctx.beginPath();
        ctx.roundRect(f.x, f.y, f.w, f.h, 12);
        ctx.fill();
        ctx.stroke();
        ctx.font = "22px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("♻️", f.x + f.w / 2, f.y + 40);
        break;
      }
      case "boombox": {
        const beat = state.son.activity === "dance" ? Math.sin(time * 18) * 3 : 0;
        ctx.fillStyle = "#2b2d42";
        ctx.beginPath();
        ctx.roundRect(f.x - beat * 0.5, f.y - beat * 0.5, f.w + beat, f.h + beat, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffd24c";
        ctx.beginPath();
        ctx.arc(f.x + 20, f.y + f.h / 2 + 2, 11, 0, Math.PI * 2);
        ctx.arc(f.x + f.w - 20, f.y + f.h / 2 + 2, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.font = "900 9px 'Trebuchet MS', sans-serif";
        ctx.fillStyle = "#fff";
        ctx.textAlign = "center";
        ctx.fillText("DANCE", f.x + f.w / 2, f.y + 13);
        break;
      }
      case "watering_stand": {
        ctx.fillStyle = "#d8f3dc";
        ctx.beginPath();
        ctx.roundRect(f.x, f.y, f.w, f.h, 10);
        ctx.fill();
        ctx.stroke();
        ctx.font = "24px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("🚿", f.x + f.w / 2, f.y + 34);
        break;
      }
    }
    ctx.restore();
  }

  function drawTaskObjects(ctx, task, time) {
    if (!task) return;
    const pulse = 1 + Math.sin(time * 7) * 0.12;

    // Draw interactive world targets for current task
    for (const item of task.items) {
      if (item.done) continue;
      ctx.save();
      ctx.translate(item.x, item.y);

      // Glowing yellow halo underneath
      ctx.fillStyle = `rgba(255, 210, 76, ${0.32 + Math.sin(time * 6) * 0.16})`;
      ctx.beginPath();
      ctx.arc(0, 0, 26 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#ff9f1c";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 20 * pulse, 0, Math.PI * 2);
      ctx.stroke();

      // Icon
      ctx.font = "24px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(item.icon, 0, Math.sin(time * 5 + item.x) * 2);

      // Mini progress ring if scrubbing/watering
      if (item.progress && item.progress > 0) {
        ctx.strokeStyle = "#26d07c";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(0, 0, 25, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * item.progress);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Highlight dropoff/tool target beacon if active!
    const carrying = AMS.Engine.getSonCarrying();
    if (task.requiresTool && carrying !== task.requiresTool && task.toolPos) {
      ctx.save();
      ctx.translate(task.toolPos.x, task.toolPos.y);
      ctx.fillStyle = `rgba(255, 210, 76, ${0.38 + Math.sin(time * 7) * 0.16})`;
      ctx.beginPath();
      ctx.arc(0, 0, 26 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "24px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(task.requiresTool === "broom" ? "🧹" : "🚿", 0, Math.sin(time * 6) * 3);
      ctx.restore();
    }

    const beacon = AMS.Tasks.getActiveTarget(task, carrying);
    if (beacon) {
      ctx.save();
      ctx.translate(beacon.x, beacon.y);
      ctx.strokeStyle = "#26d07c";
      ctx.lineWidth = 4;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, 34 + Math.sin(time * 7) * 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Floating bouncing arrow above target
      const ay = -46 + Math.sin(time * 8) * 6;
      ctx.fillStyle = "#ffd24c";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, ay + 14);
      ctx.lineTo(-11, ay);
      ctx.lineTo(11, ay);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (beacon.label) {
        ctx.font = "900 10px 'Trebuchet MS', sans-serif";
        ctx.fillStyle = "#fff";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.textAlign = "center";
        ctx.strokeText(beacon.label.toUpperCase(), 0, ay - 8);
        ctx.fillText(beacon.label.toUpperCase(), 0, ay - 8);
      }
      ctx.restore();
    }
  }

  function drawBall(ctx, ball) {
    ctx.save();
    ctx.translate(ball.x, ball.y);
    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.beginPath();
    ctx.ellipse(0, ball.r * 0.75, ball.r * 0.9, ball.r * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rolling soccer ball
    ctx.rotate(ball.rot);
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, ball.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Classic pentagon pattern
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      const a = i * (Math.PI / 2);
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 9, Math.sin(a) * 9, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSpeechBubble(ctx, entity, text, isMom, time) {
    if (!text) return;
    ctx.save();
    ctx.font = "800 13px 'Trebuchet MS', sans-serif";
    const maxW = 210;
    const words = text.split(" ");
    const lines = [];
    let cur = "";
    for (const w of words) {
      const test = cur ? cur + " " + w : w;
      if (ctx.measureText(test).width > maxW - 22 && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);

    const bw = Math.min(maxW, Math.max(...lines.map(l => ctx.measureText(l).width)) + 24);
    const bh = lines.length * 17 + 14;
    const bx = entity.x - bw / 2;
    const by = entity.y - 86 - bh + Math.sin(time * 6) * 2;

    ctx.fillStyle = isMom ? "#fff0f2" : "#f0fbff";
    ctx.strokeStyle = isMom ? "#b80f2b" : INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 12);
    ctx.fill();
    ctx.stroke();

    // Tail
    ctx.beginPath();
    ctx.moveTo(entity.x - 7, by + bh - 2);
    ctx.lineTo(entity.x, by + bh + 9);
    ctx.lineTo(entity.x + 8, by + bh - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    lines.forEach((line, idx) => {
      ctx.fillText(line, entity.x, by + 7 + idx * 17);
    });
    ctx.restore();
  }

  function drawInteractPrompt(ctx, prompt, time) {
    if (!prompt) return;
    const y = prompt.y - 46 + Math.sin(time * 7) * 3;
    ctx.save();
    ctx.font = "900 12px 'Trebuchet MS', sans-serif";
    const text = `[${prompt.key}] ${prompt.label}`;
    const w = ctx.measureText(text).width + 18;
    ctx.fillStyle = "#ffe066";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(prompt.x - w / 2, y - 13, w, 24, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, prompt.x, y - 1);
    ctx.restore();
  }

  function drawOffscreenArrow(ctx, vw, vh, cam, tx, ty, color, label) {
    const sx = (tx - cam.x) * cam.zoom + vw / 2;
    const sy = (ty - cam.y) * cam.zoom + vh / 2;
    const pad = 42;
    if (sx >= pad && sx <= vw - pad && sy >= 90 && sy <= vh - 80) return;

    const dx = sx - vw / 2;
    const dy = sy - vh / 2;
    const angle = Math.atan2(dy, dx);
    const rx = vw / 2 - 54;
    const ry = vh / 2 - 110;
    const ex = vw / 2 + Math.max(-rx, Math.min(rx, Math.cos(angle) * rx * 1.15));
    const ey = vh / 2 + Math.max(-ry, Math.min(ry, Math.sin(angle) * ry * 1.15));

    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(-10, -10);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-10, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.rotate(-angle);
    ctx.font = "900 10px 'Trebuchet MS', sans-serif";
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.textAlign = "center";
    ctx.strokeText(label, 0, -16);
    ctx.fillText(label, 0, -16);
    ctx.restore();
  }

  function draw(ctx, vw, vh, state) {
    if (!floorCache) buildFloorCache();
    const { cam, time, son, mom, ball, particles, popups, task, anger, prompt } = state;

    ctx.clearRect(0, 0, vw, vh);
    ctx.fillStyle = "#3f7535";
    ctx.fillRect(0, 0, vw, vh);

    ctx.save();
    ctx.translate(vw / 2, vh / 2);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x + cam.shakeX, -cam.y + cam.shakeY);

    // 1. Cached floors + lawn + sunlight
    ctx.drawImage(floorCache, 0, 0);

    // 2. Flat rugs / patio underneath entities
    for (const f of AMS.World.furniture) {
      if (!f.solid) drawFurnitureItem(ctx, f, state, time);
    }

    // 3. Dropped biscuit wrapper clue (if event spawned)
    if (state.wrapperClue) {
      ctx.save();
      ctx.font = "22px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("🍪", state.wrapperClue.x, state.wrapperClue.y);
      ctx.restore();
    }

    // 4. Walls
    drawWalls(ctx);

    // 5. Task objects & beacons
    drawTaskObjects(ctx, task, time);

    // 6. Y-Sorted Furniture + Characters + Ball for crisp 2.5D depth!
    const drawList = [];
    for (const f of AMS.World.furniture) {
      if (!f.solid) continue;
      drawList.push({
        sortY: f.y + f.h,
        draw: () => drawFurnitureItem(ctx, f, state, time)
      });
    }
    drawList.push({
      sortY: ball.y + ball.r,
      draw: () => drawBall(ctx, ball)
    });
    drawList.push({
      sortY: son.y + 8,
      draw: () => AMS.Characters.drawSon(ctx, son, time, mom.state === "CHASE")
    });
    drawList.push({
      sortY: mom.y + 8,
      draw: () => AMS.Characters.drawMom(ctx, mom, time, anger)
    });
    drawList.sort((a, b) => a.sortY - b.sortY);
    for (const item of drawList) item.draw();

    // 7. Particles (dust clouds, sparkles, water drops, biscuit crumbs, shards!)
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 8. Interact prompt
    drawInteractPrompt(ctx, prompt, time);

    // 9. Speech bubbles (always crisp on top!)
    if (mom.speechTimer > 0 && mom.state !== "AWAY") {
      drawSpeechBubble(ctx, mom, mom.speech, true, time);
    }
    if (son.speechTimer > 0 && !son.hiddenSpot) {
      drawSpeechBubble(ctx, son, son.speech, false, time);
    }

    // 10. Comic popups (+FUN, -ANGER, BONK!, CRASH!)
    for (const pop of popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (pop.life / pop.maxLife) * 1.4);
      ctx.font = `900 ${pop.size || 18}px 'Trebuchet MS', sans-serif`;
      ctx.textAlign = "center";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }

    ctx.restore();

    // 11. Off-screen directional arrows (CHORE & FURIOUS MOM!)
    if (state.mode === "playing") {
      const target = task ? AMS.Tasks.getActiveTarget(task, son.carrying) : null;
      if (target) {
        drawOffscreenArrow(ctx, vw, vh, cam, target.x, target.y, "#ffd24c", "CHORE");
      }
      if (mom.state === "CHASE") {
        drawOffscreenArrow(ctx, vw, vh, cam, mom.x, mom.y, "#ff3b4e", "MOM!");
      }
    }
  }

  return { draw };
})();
