/* =====================================================
   ANGRY MOM SIMULATOR - Interactive Household Task System
   All 10 chores with real physical pick-up / clean / drop!
   ===================================================== */
window.AMS = window.AMS || {};

AMS.Tasks = (function () {
  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function createTask(templateId) {
    const tpl = templateId
      ? AMS.CONFIG.TASK_TEMPLATES.find(t => t.id === templateId)
      : pick(AMS.CONFIG.TASK_TEMPLATES);

    const task = {
      id: tpl.id,
      title: tpl.title,
      hint: tpl.hint,
      angerDrop: tpl.angerDrop,
      funDrop: tpl.funDrop,
      kind: "pickup_drop",
      requiresTool: null,
      toolLabel: "",
      toolPos: null,
      dropPos: null,
      dropLabel: "",
      carryType: null,
      items: [],
      doneCount: 0,
      totalCount: 0,
      age: 0
    };

    switch (tpl.id) {
      case "wash_dishes":
        task.kind = "pickup_scrub";
        task.carryType = "dishes";
        task.dropPos = { x: 1110, y: 205 };
        task.dropLabel = "Sink";
        task.items = [
          { x: 1005, y: 220, icon: "🍽️", done: false, progress: 0, label: "Dirty Plates" }
        ];
        break;

      case "sweep_floor":
        task.kind = "tool_clean";
        task.requiresTool = "broom";
        task.toolLabel = "Broom";
        task.toolPos = { x: 1358, y: 412 };
        task.items = [
          { x: 840, y: 310, icon: "💨", done: false, progress: 0, label: "Dust" },
          { x: 960, y: 590, icon: "💨", done: false, progress: 0, label: "Crumbs" },
          { x: 1295, y: 695, icon: "💨", done: false, progress: 0, label: "Mud" },
          { x: 430, y: 300, icon: "💨", done: false, progress: 0, label: "Dust" }
        ];
        break;

      case "take_garbage":
        task.kind = "pickup_drop";
        task.carryType = "garbage";
        task.dropPos = { x: 228, y: 550 };
        task.dropLabel = "Outdoor Bin";
        task.items = [
          { x: 1350, y: 196, icon: "🗑️", done: false, progress: 0, label: "Garbage Bag" }
        ];
        break;

      case "clean_bedroom":
        task.kind = "pickup_drop";
        task.carryType = "mess";
        task.dropPos = { x: 520, y: 405 };
        task.dropLabel = "Laundry Basket";
        task.items = [
          { x: 355, y: 265, icon: "🧦", done: false, progress: 0, label: "Dirty Sock" },
          { x: 480, y: 285, icon: "📰", done: false, progress: 0, label: "Old Magazine" },
          { x: 320, y: 410, icon: "🍬", done: false, progress: 0, label: "Wrapper" }
        ];
        break;

      case "fold_clothes":
        task.kind = "pickup_drop";
        task.carryType = "clothes";
        task.dropPos = { x: 255, y: 408 };
        task.dropLabel = "Wardrobe";
        task.items = [
          { x: 365, y: 225, icon: "👕", done: false, progress: 0, label: "Shirt" },
          { x: 465, y: 345, icon: "👖", done: false, progress: 0, label: "Jeans" },
          { x: 505, y: 235, icon: "🧥", done: false, progress: 0, label: "Jacket" }
        ];
        break;

      case "arrange_books":
        task.kind = "pickup_drop";
        task.carryType = "book";
        task.dropPos = { x: 1055, y: 585 };
        task.dropLabel = "Bookshelf";
        task.items = [
          { x: 750, y: 605, icon: "📕", done: false, progress: 0, label: "Red Book" },
          { x: 965, y: 600, icon: "📘", done: false, progress: 0, label: "Blue Book" },
          { x: 1040, y: 785, icon: "📗", done: false, progress: 0, label: "Green Book" }
        ];
        break;

      case "water_plants":
        task.kind = "tool_clean";
        task.requiresTool = "watering_can";
        task.toolLabel = "Watering Can";
        task.toolPos = { x: 520, y: 562 };
        task.items = [
          { x: 215, y: 785, icon: "🥀", done: false, progress: 0, label: "Dry Flowers" },
          { x: 452, y: 625, icon: "🥀", done: false, progress: 0, label: "Patio Flowers" },
          { x: 1058, y: 888, icon: "🥀", done: false, progress: 0, label: "Living Plant" }
        ];
        break;

      case "clean_kitchen":
        task.kind = "wipe_spots";
        task.items = [
          { x: 770, y: 235, icon: "🫟", done: false, progress: 0, label: "Juice Spill" },
          { x: 1215, y: 235, icon: "🍪", done: false, progress: 0, label: "Biscuit Crumbs" },
          { x: 1235, y: 385, icon: "☕", done: false, progress: 0, label: "Tea Stain" }
        ];
        break;

      case "arrange_living":
        task.kind = "wipe_spots";
        task.items = [
          { x: 745, y: 705, icon: "🛋️", done: false, progress: 0, label: "Loose Cushion" },
          { x: 1030, y: 705, icon: "📺", done: false, progress: 0, label: "TV Remote" },
          { x: 890, y: 605, icon: "🗞️", done: false, progress: 0, label: "Newspaper" }
        ];
        break;

      case "collect_toys":
        task.kind = "pickup_drop";
        task.carryType = "toy";
        task.dropPos = { x: 735, y: 830 };
        task.dropLabel = "Toy Box";
        task.items = [
          { x: 410, y: 730, icon: "🤖", done: false, progress: 0, label: "Robot" },
          { x: 1245, y: 315, icon: "🚗", done: false, progress: 0, label: "Toy Car" },
          { x: 415, y: 345, icon: "🧩", done: false, progress: 0, label: "Puzzle" }
        ];
        break;
    }

    task.totalCount = task.items.length;
    return task;
  }

  function getActiveTarget(task, carrying) {
    if (!task) return null;
    if (task.requiresTool && carrying !== task.requiresTool) {
      return { x: task.toolPos.x, y: task.toolPos.y, label: task.toolLabel };
    }
    if ((task.kind === "pickup_drop" || task.kind === "pickup_scrub") && carrying === task.carryType) {
      return { x: task.dropPos.x, y: task.dropPos.y, label: task.dropLabel };
    }
    const next = task.items.find(it => !it.done);
    if (next) return { x: next.x, y: next.y, label: next.label };
    return null;
  }

  return { createTask, getActiveTarget };
})();
