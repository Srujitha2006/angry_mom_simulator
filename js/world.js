/* =====================================================
   ANGRY MOM SIMULATOR - Interactive 5-Room House World
   ===================================================== */
window.AMS = window.AMS || {};

AMS.World = (function () {
  const WALL_T = 18;

  // 5 distinct rooms forming a fun Scooby-Doo chase loop!
  const rooms = [
    { id: "bedroom",  name: "Bedroom",     x: 100,  y: 80,  w: 560, h: 400, floor: "carpet" },
    { id: "kitchen",  name: "Kitchen",     x: 660,  y: 80,  w: 820, h: 400, floor: "tile" },
    { id: "garden",   name: "Garden",      x: 100,  y: 480, w: 560, h: 480, floor: "grass" },
    { id: "living",   name: "Living Room", x: 660,  y: 480, w: 520, h: 480, floor: "wood" },
    { id: "bathroom", name: "Bathroom",    x: 1180, y: 480, w: 300, h: 480, floor: "aqua" }
  ];

  // Helper for walls with crisp doorway gaps
  const walls = [
    // Outer perimeter walls (fence on Garden bottom/left)
    { x: 91,  y: 71,  w: 1398, h: WALL_T, kind: "wall" }, // Top outer
    { x: 91,  y: 71,  w: WALL_T, h: 418, kind: "wall" },  // Bedroom left
    { x: 1471, y: 71, w: WALL_T, h: 898, kind: "wall" },  // East outer
    { x: 651, y: 951, w: 838, h: WALL_T, kind: "wall" },  // South house wall
    // Garden wooden fence
    { x: 91,  y: 480, w: WALL_T, h: 488, kind: "fence" },
    { x: 91,  y: 951, w: 570, h: WALL_T, kind: "fence" },

    // Bedroom <-> Kitchen (doorway y: 220..340)
    { x: 651, y: 80,  w: WALL_T, h: 140, kind: "wall" },
    { x: 651, y: 340, w: WALL_T, h: 148, kind: "wall" },

    // Bedroom <-> Garden (doorway x: 250..370)
    { x: 100, y: 471, w: 150, h: WALL_T, kind: "wall" },
    { x: 370, y: 471, w: 290, h: WALL_T, kind: "wall" },

    // Kitchen <-> Living Room (wide archway x: 800..940)
    { x: 660, y: 471, w: 140, h: WALL_T, kind: "wall" },
    { x: 940, y: 471, w: 240, h: WALL_T, kind: "wall" },

    // Kitchen <-> Bathroom (doorway x: 1270..1380)
    { x: 1180, y: 471, w: 90, h: WALL_T, kind: "wall" },
    { x: 1380, y: 471, w: 100, h: WALL_T, kind: "wall" },

    // Garden <-> Living Room (sliding door y: 660..790)
    { x: 651, y: 480, w: WALL_T, h: 180, kind: "wall" },
    { x: 651, y: 790, w: WALL_T, h: 170, kind: "wall" },

    // Living Room <-> Bathroom (doorway y: 680..790)
    { x: 1171, y: 480, w: WALL_T, h: 200, kind: "wall" },
    { x: 1171, y: 790, w: WALL_T, h: 170, kind: "wall" }
  ];

  // Solid & interactive furniture across all 5 rooms
  const furniture = [
    // === BEDROOM ===
    { id: "bed", type: "bed", room: "bedroom", x: 130, y: 115, w: 150, h: 190, solid: true, label: "Bed", action: "sleep" },
    { id: "nightstand", type: "nightstand", room: "bedroom", x: 292, y: 120, w: 52, h: 48, solid: true },
    { id: "gaming_desk", type: "gaming_desk", room: "bedroom", x: 430, y: 102, w: 180, h: 72, solid: true, label: "Gaming PC", action: "games" },
    { id: "wardrobe", type: "wardrobe", room: "bedroom", x: 125, y: 365, w: 100, h: 86, solid: true, label: "Wardrobe", hide: true, action: "hide" },
    { id: "laundry_basket", type: "laundry_basket", room: "bedroom", x: 545, y: 375, w: 66, h: 66, solid: true, label: "Laundry Basket" },
    { id: "bed_rug", type: "rug", room: "bedroom", x: 300, y: 230, w: 180, h: 125, solid: false, color: "#ffd59e" },

    // === KITCHEN ===
    { id: "fridge", type: "fridge", room: "kitchen", x: 700, y: 102, w: 84, h: 78, solid: true, label: "Fridge (Snacks)", action: "snacks" },
    { id: "cupboard", type: "cupboard", room: "kitchen", x: 795, y: 102, w: 115, h: 62, solid: true, label: "Biscuit Cupboard", action: "snacks" },
    { id: "kitchen_counter", type: "counter", room: "kitchen", x: 920, y: 102, w: 280, h: 66, solid: true, label: "Kitchen Counter" },
    { id: "sink", type: "sink", room: "kitchen", x: 1065, y: 102, w: 96, h: 66, solid: true, label: "Sink (Dishes)" },
    { id: "stove", type: "stove", room: "kitchen", x: 1210, y: 102, w: 100, h: 66, solid: true, label: "Stove" },
    { id: "trash_can", type: "trash_can", room: "kitchen", x: 1385, y: 112, w: 60, h: 60, solid: true, label: "Trash Can" },
    { id: "dining_table", type: "table", room: "kitchen", x: 920, y: 265, w: 170, h: 98, solid: true, label: "Dining Table" },
    { id: "broom_stand", type: "broom_stand", room: "kitchen", x: 1395, y: 390, w: 52, h: 52, solid: true, label: "Broom Stand" },

    // === LIVING ROOM ===
    { id: "tv_stand", type: "tv_stand", room: "living", x: 795, y: 880, w: 185, h: 56, solid: true, label: "TV", action: "tv_toggle" },
    { id: "sofa", type: "sofa", room: "living", x: 785, y: 665, w: 205, h: 74, solid: true, label: "Sofa", action: "tv" },
    { id: "coffee_table", type: "coffee_table", room: "living", x: 830, y: 758, w: 115, h: 50, solid: true, label: "Coffee Table", hide: true, action: "hide" },
    { id: "bookshelf", type: "bookshelf", room: "living", x: 1095, y: 510, w: 62, h: 145, solid: true, label: "Bookshelf" },
    { id: "toy_box", type: "toy_box", room: "living", x: 690, y: 870, w: 72, h: 62, solid: true, label: "Toy Box" },
    { id: "living_rug", type: "rug", room: "living", x: 750, y: 640, w: 275, h: 215, solid: false, color: "#9ad0ec" },
    { id: "plant_living", type: "plant_pot", room: "living", x: 1095, y: 860, w: 56, h: 56, solid: true, label: "Living Room Plant" },

    // === BATHROOM ===
    { id: "bathtub", type: "bathtub", room: "bathroom", x: 1215, y: 835, w: 230, h: 100, solid: true, label: "Shower Curtain", hide: true, action: "hide" },
    { id: "toilet", type: "toilet", room: "bathroom", x: 1400, y: 535, w: 54, h: 66, solid: true },
    { id: "bath_sink", type: "bath_sink", room: "bathroom", x: 1385, y: 635, w: 70, h: 86, solid: true, label: "Bathroom Sink" },

    // === GARDEN / BACKYARD ===
    { id: "garden_bush_big", type: "bush", room: "garden", x: 145, y: 620, w: 115, h: 92, solid: true, label: "Big Bush", hide: true, action: "hide" },
    { id: "garden_bush_2", type: "bush", room: "garden", x: 485, y: 825, w: 105, h: 84, solid: true, label: "Garden Bush", hide: true, action: "hide" },
    { id: "flower_bed_1", type: "flower_bed", room: "garden", x: 150, y: 820, w: 135, h: 72, solid: true, label: "Garden Flowers" },
    { id: "flower_bed_2", type: "flower_bed", room: "garden", x: 380, y: 525, w: 145, h: 68, solid: true, label: "Patio Flowers" },
    { id: "garden_bin", type: "garden_bin", room: "garden", x: 130, y: 515, w: 64, h: 64, solid: true, label: "Outdoor Trash Bin" },
    { id: "boombox", type: "boombox", room: "garden", x: 325, y: 855, w: 76, h: 52, solid: true, label: "Boombox (Dance!)", action: "dance" },
    { id: "patio_deck", type: "patio", room: "garden", x: 225, y: 492, w: 165, h: 88, solid: false },
    { id: "watering_can_stand", type: "watering_stand", room: "garden", x: 545, y: 520, w: 50, h: 50, solid: true, label: "Watering Can" }
  ];

  // Decorative windows along exterior walls (for sunlight rays!)
  const windows = [
    { x: 280, y: 74, w: 96, h: 12, dir: "south" },
    { x: 960, y: 74, w: 130, h: 12, dir: "south" },
    { x: 1290, y: 74, w: 90, h: 12, dir: "south" },
    { x: 830, y: 954, w: 110, h: 12, dir: "north" }
  ];

  // Precomputed room patrol waypoints for Mom AI
  const patrolPoints = [
    { x: 380, y: 310, room: "bedroom" },
    { x: 860, y: 215, room: "kitchen" },
    { x: 1260, y: 290, room: "kitchen" },
    { x: 885, y: 585, room: "living" },
    { x: 1030, y: 785, room: "living" },
    { x: 1300, y: 690, room: "bathroom" },
    { x: 400, y: 695, room: "garden" }
  ];

  // Hide spots with exact exit points & peek offsets
  const hideSpots = [
    { id: "wardrobe", x: 175, y: 408, exitX: 255, exitY: 408, label: "Wardrobe", room: "bedroom" },
    { id: "garden_bush_big", x: 202, y: 666, exitX: 292, exitY: 666, label: "Garden Bush", room: "garden" },
    { id: "garden_bush_2", x: 536, y: 865, exitX: 448, exitY: 865, label: "Hedge Bush", room: "garden" },
    { id: "bathtub", x: 1320, y: 880, exitX: 1320, exitY: 795, label: "Shower Curtain", room: "bathroom" },
    { id: "coffee_table", x: 887, y: 783, exitX: 887, exitY: 842, label: "Coffee Table", room: "living" }
  ];

  // Collect all solid AABB rectangles
  const solidRects = [
    ...walls.map(w => ({ x: w.x, y: w.y, w: w.w, h: w.h, src: "wall" })),
    ...furniture.filter(f => f.solid).map(f => ({ x: f.x, y: f.y, w: f.w, h: f.h, src: f.id }))
  ];

  // Breakable vase sits on top of coffee table
  const vaseAnchor = { x: 887, y: 790 };

  function getRoomAt(x, y) {
    for (const r of rooms) {
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        return r;
      }
    }
    return { id: "outside", name: "Yard", x: 0, y: 0, w: 1600, h: 1040, floor: "grass" };
  }

  function getFurniture(id) {
    return furniture.find(f => f.id === id) || null;
  }

  function resolveCircleCollisions(entity, radius) {
    const W = AMS.CONFIG.WORLD_W;
    const H = AMS.CONFIG.WORLD_H;
    entity.x = Math.max(radius + 20, Math.min(W - radius - 20, entity.x));
    entity.y = Math.max(radius + 20, Math.min(H - radius - 20, entity.y));

    for (let iter = 0; iter < 2; iter++) {
      for (let i = 0; i < solidRects.length; i++) {
        const r = solidRects[i];
        const cx = Math.max(r.x, Math.min(entity.x, r.x + r.w));
        const cy = Math.max(r.y, Math.min(entity.y, r.y + r.h));
        const dx = entity.x - cx;
        const dy = entity.y - cy;
        const distSq = dx * dx + dy * dy;
        if (distSq < radius * radius) {
          const dist = Math.sqrt(distSq);
          if (dist > 0.0001) {
            const overlap = radius - dist;
            entity.x += (dx / dist) * overlap;
            entity.y += (dy / dist) * overlap;
          } else {
            // Inside rect fallback: push out to nearest edge
            const left = Math.abs(entity.x - r.x);
            const right = Math.abs(r.x + r.w - entity.x);
            const top = Math.abs(entity.y - r.y);
            const bottom = Math.abs(r.y + r.h - entity.y);
            const min = Math.min(left, right, top, bottom);
            if (min === left) entity.x = r.x - radius;
            else if (min === right) entity.x = r.x + r.w + radius;
            else if (min === top) entity.y = r.y - radius;
            else entity.y = r.y + r.h + radius;
          }
        }
      }
    }
  }

  function hasLineOfSight(ax, ay, bx, by) {
    const steps = Math.ceil(Math.hypot(bx - ax, by - ay) / 18);
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const px = ax + (bx - ax) * t;
      const py = ay + (by - ay) * t;
      for (let j = 0; j < walls.length; j++) {
        const w = walls[j];
        if (w.kind === "fence") continue;
        if (px >= w.x && px <= w.x + w.w && py >= w.y && py <= w.y + w.h) {
          return false;
        }
      }
    }
    return true;
  }

  function pointBlocked(x, y, pad = 16) {
    for (let i = 0; i < solidRects.length; i++) {
      const r = solidRects[i];
      if (x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad) {
        return true;
      }
    }
    return false;
  }

  function distToRect(px, py, r) {
    const cx = Math.max(r.x, Math.min(px, r.x + r.w));
    const cy = Math.max(r.y, Math.min(py, r.y + r.h));
    return Math.hypot(px - cx, py - cy);
  }

  return {
    rooms,
    walls,
    furniture,
    windows,
    patrolPoints,
    hideSpots,
    solidRects,
    vaseAnchor,
    getRoomAt,
    getFurniture,
    resolveCircleCollisions,
    hasLineOfSight,
    pointBlocked,
    distToRect
  };
})();
