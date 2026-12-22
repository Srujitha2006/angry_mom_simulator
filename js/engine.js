/* =====================================================
   ANGRY MOM SIMULATOR - Core Game Engine & AI Loop
   ===================================================== */
window.AMS = window.AMS || {};

AMS.Engine = (function () {
  const CFG = AMS.CONFIG;
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let lastFrame = 0;
  let rafId = null;

  // Input state
  const keys = {};
  const touchDir = { up: false, down: false, left: false, right: false };
  let touchRun = false;

  // Game mode & UI refs
  let selectedMode = "endless"; // "endless" | "challenge"
  let state = null;
  let lastHudSync = 0;
  let toastTimer = null;

  const $ = id => document.getElementById(id);

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function loadRecords() {
    try {
      const raw = localStorage.getItem(CFG.STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { bestScore: 0, bestTime: 0 };
  }

  function saveRecords(score, time) {
    const rec = loadRecords();
    let isNew = false;
    if (score > rec.bestScore) {
      rec.bestScore = Math.round(score);
      isNew = true;
    }
    if (time > rec.bestTime) {
      rec.bestTime = Math.floor(time);
    }
    try {
      localStorage.setItem(CFG.STORAGE_KEY, JSON.stringify(rec));
    } catch (e) {}
    return { rec, isNew };
  }

  function updateMenuRecords() {
    const rec = loadRecords();
    $("menu-best-score").textContent = rec.bestScore.toLocaleString();
    $("menu-best-time").textContent = formatTime(rec.bestTime);
  }

  function createInitialState(mode) {
    const s = {
      mode, // "menu" | "playing" | "paused" | "gameover"
      challengeMode: selectedMode === "challenge",
      time: 0,
      elapsed: 0,
      anger: 10,
      fun: 68,
      stamina: 100,
      tvOn: false,
      gamingActive: false,
      vaseBroken: false,
      wrapperClue: null,
      hideBonusTimer: 0,
      apologyCooldown: 0,
      eventTimer: 16,
      taskIgnoreTimer: 0,
      nextTaskTimer: 0,
      score: 0,
      angerSamples: 0,
      angerSum: 0,
      funSamples: 0,
      funSum: 0,

      // Progression stats
      stats: {
        tasksDone: 0,
        funActivities: 0,
        caughtCount: 0,
        escapes: 0,
        maxFun: 68,
        minAnger: 10,
        brokenCount: 0
      },

      // Characters
      son: {
        x: 885,
        y: 590,
        vx: 0,
        vy: 0,
        facingX: 1,
        speed: 0,
        sprinting: false,
        activity: null, // null | "tv" | "snacks" | "games" | "sleep" | "dance"
        activityTimer: 0,
        carrying: null, // null | "dishes" | "broom" | "watering_can" | "garbage" | "clothes" | "book" | "toy" | "mess"
        hiddenSpot: null,
        hiddenTimer: 0,
        stunTimer: 0,
        workingTimer: 0,
        speech: "",
        speechTimer: 0,
        lastSeenByMom: 0
      },

      mom: {
        x: 1210,
        y: 230,
        facingX: -1,
        speed: 0,
        state: "PATROL", // PATROL | CHASE | INVESTIGATE | LECTURE | CONFUSED | PHONE | AWAY | COOLDOWN
        stateTimer: 0,
        pose: "hips",
        prop: null, // "slipper" | "broom" | null
        patrolIdx: 0,
        path: [],
        pathTimer: 0,
        investigatePos: null,
        alertTimer: 0,
        speech: "",
        speechTimer: 0,
        wasChasing: false,
        lastRoomSpoken: ""
      },

      ball: {
        x: 420,
        y: 710,
        vx: 0,
        vy: 0,
        r: CFG.BALL_RADIUS,
        rot: 0,
        vaseCooldown: 0
      },

      cam: {
        x: 820,
        y: 520,
        zoom: 1,
        shake: 0,
        shakeX: 0,
        shakeY: 0
      },

      task: null,
      particles: [],
      popups: [],
      prompt: null,
      demoTimer: 0
    };
    return s;
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    vw = window.innerWidth;
    vh = window.innerHeight;
    canvas.width = Math.floor(vw * dpr);
    canvas.height = Math.floor(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnParticles(x, y, color, count = 10, speed = 130, size = 5, life = 0.5) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.3 + Math.random() * 0.7) * speed;
      state.particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        color,
        size: size * (0.6 + Math.random() * 0.7),
        life: life * (0.7 + Math.random() * 0.5),
        maxLife: life
      });
    }
  }

  function spawnPopup(x, y, text, color = "#fff", size = 18) {
    state.popups.push({
      x, y,
      vy: -42,
      text,
      color,
      size,
      life: 1.05,
      maxLife: 1.05
    });
  }

  function shakeScreen(amount) {
    state.cam.shake = Math.max(state.cam.shake, amount);
  }

  function momSay(text, dur = 3.2) {
    state.mom.speech = text;
    state.mom.speechTimer = dur;
  }

  function sonSay(text, dur = 2.6) {
    state.son.speech = text;
    state.son.speechTimer = dur;
  }

  function showToast(icon, text, tone = "funny") {
    const el = $("event-toast");
    $("event-icon").textContent = icon;
    $("event-text").textContent = text;
    el.className = `event-toast ${tone}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.add("hidden");
    }, 3600);
  }

  function addAnger(delta) {
    const prev = state.anger;
    state.anger = clamp(state.anger + delta, 0, 100);
    if (state.anger < state.stats.minAnger && state.mode === "playing") {
      state.stats.minAnger = Math.round(state.anger);
    }

    if (state.mode !== "playing") return;

    // Auto-enter Chase Mode at 25%!
    if (prev < CFG.CHASE_THRESHOLD && state.anger >= CFG.CHASE_THRESHOLD) {
      if (state.mom.state !== "PHONE" && state.mom.state !== "AWAY") {
        enterChaseMode();
      }
    }
    // Furious mode audio stinger at 75%
    if (prev < CFG.FURIOUS_THRESHOLD && state.anger >= CFG.FURIOUS_THRESHOLD) {
      AMS.Audio.furiousAlert();
      momSay(pick(CFG.MOM_LINES.furious), 3.4);
      showToast("🔥", "FURIOUS MODE! Mom is unstoppable!", "bad");
      shakeScreen(10);
    }
    // Auto-calm below 25%!
    if (prev >= CFG.CHASE_THRESHOLD && state.anger < CFG.CHASE_THRESHOLD) {
      if (state.mom.state === "CHASE") {
        state.mom.state = "PATROL";
        state.mom.prop = null;
        state.mom.wasChasing = false;
        momSay("Okay, I'm calming down. Keep it clean!", 3.0);
        showToast("😌", "Mom calmed down and stopped chasing!", "good");
      }
    }
    // Game Over at 100%!
    if (state.anger >= CFG.GAMEOVER_ANGER) {
      triggerGameOver(false);
    }
  }

  function addFun(delta) {
    state.fun = clamp(state.fun + delta, 0, 100);
    if (state.fun > state.stats.maxFun && state.mode === "playing") {
      state.stats.maxFun = Math.round(state.fun);
    }
  }

  function enterChaseMode() {
    state.mom.state = "CHASE";
    state.mom.alertTimer = 1.6;
    state.mom.wasChasing = true;
    state.mom.pathTimer = 0;
    AMS.Audio.chaseStart();
    momSay(pick(CFG.MOM_LINES.chase), 3.0);
    sonSay(pick(CFG.SON_LINES.chase), 2.4);
    showToast("🩴", "CHASE MODE! Mom grabbed her slipper!", "bad");
    spawnPopup(state.mom.x, state.mom.y - 68, "CHASE!", "#ff3b4e", 22);
  }

  function assignNewTask(silent = false) {
    const prevId = state.task ? state.task.id : null;
    let next;
    for (let i = 0; i < 4; i++) {
      next = AMS.Tasks.createTask();
      if (next.id !== prevId) break;
    }
    state.task = next;
    state.taskIgnoreTimer = 0;
    state.nextTaskTimer = 0;
    // Clear mismatched carried item if Mom switches chores unexpectedly
    if (state.son.carrying && state.son.carrying !== next.carryType && state.son.carrying !== next.requiresTool) {
      state.son.carrying = null;
    }
    if (!silent) {
      momSay(pick(CFG.MOM_LINES.assign), 3.2);
      showToast("📋", `New Chore: ${next.title}`, "funny");
    }
  }

  function completeCurrentTask() {
    const t = state.task;
    if (!t) return;
    state.stats.tasksDone += 1;
    state.son.carrying = null;
    state.score += 180;
    addAnger(-t.angerDrop);
    addFun(-t.funDrop * 0.5); // Chores aren't fun, but escaping Mom is!
    AMS.Audio.taskDone();
    spawnParticles(state.son.x, state.son.y - 16, "#ffd24c", 18, 170, 6, 0.7);
    spawnParticles(state.son.x, state.son.y - 16, "#26d07c", 14, 150, 5, 0.65);
    spawnPopup(state.son.x, state.son.y - 54, `-${t.angerDrop}% ANGER!`, "#26d07c", 22);
    sonSay(pick(CFG.SON_LINES.taskDone), 2.6);
    if (state.mom.state !== "PHONE" && state.mom.state !== "AWAY") {
      momSay(pick(CFG.MOM_LINES.taskDone), 2.8);
    }
    showToast("✅", `Done! ${t.title} (-${t.angerDrop}% Anger)`, "good");

    // Brief deterministic breather before assigning next chore (respects pause/restart!)
    state.task = null;
    state.nextTaskTimer = 3.2;
  }

  function breakVase(byEvent = false) {
    if (state.vaseBroken) return;
    state.vaseBroken = true;
    state.stats.brokenCount += 1;
    const va = AMS.World.vaseAnchor;
    AMS.Audio.crash();
    shakeScreen(12);
    spawnParticles(va.x, va.y, "#74c0fc", 22, 200, 6, 0.7);
    spawnParticles(va.x, va.y, "#ffbe0b", 10, 140, 5, 0.6);
    spawnPopup(va.x, va.y - 28, "CRASH!!", "#ff3b4e", 26);
    addAnger(12);
    addFun(6); // Funny chaos!
    sonSay(pick(CFG.SON_LINES.breakVase), 2.8);
    momSay(pick(CFG.MOM_LINES.ball), 3.2);
    showToast("💥", byEvent ? "Oops! Ball broke Mom's vase! (+12% Anger)" : "CRASH! You broke the vase! (+12% Anger)", "bad");
    if (state.mom.state !== "PHONE" && state.mom.state !== "AWAY") {
      state.mom.investigatePos = { x: va.x, y: va.y + 40 };
      if (state.mom.state !== "CHASE") {
        state.mom.state = "INVESTIGATE";
        state.mom.stateTimer = 5;
      }
    }
  }

  /* =====================================================
     FIND NEAREST CONTEXTUAL INTERACTION PROMPT
     ===================================================== */
  function computePrompt() {
    if (state.mode !== "playing") return null;
    const son = state.son;

    if (son.hiddenSpot) {
      return {
        key: "E",
        label: "Exit Hiding",
        x: son.hiddenSpot.x,
        y: son.hiddenSpot.y,
        run: () => toggleHide(son.hiddenSpot)
      };
    }

    // 1. Check active task targets FIRST (highest priority!)
    const t = state.task;
    if (t) {
      // Needs tool?
      if (t.requiresTool && son.carrying !== t.requiresTool) {
        if (Math.hypot(son.x - t.toolPos.x, son.y - t.toolPos.y) < 74) {
          return {
            key: "E",
            label: `Grab ${t.toolLabel}`,
            x: t.toolPos.x,
            y: t.toolPos.y,
            run: () => {
              son.carrying = t.requiresTool;
              AMS.Audio.pickup();
              spawnPopup(son.x, son.y - 45, `${t.toolLabel}!`, "#ffd24c", 16);
              sonSay(pick(CFG.SON_LINES.chore), 2.0);
            }
          };
        }
      }
      // Carrying item to dropoff / sink?
      if ((t.kind === "pickup_drop" || t.kind === "pickup_scrub") && son.carrying === t.carryType) {
        if (Math.hypot(son.x - t.dropPos.x, son.y - t.dropPos.y) < 86) {
          return {
            key: "E",
            label: t.kind === "pickup_scrub" ? "Scrub Clean!" : `Put in ${t.dropLabel}`,
            x: t.dropPos.x,
            y: t.dropPos.y,
            run: () => {
              son.carrying = null;
              son.workingTimer = 0.6;
              if (t.kind === "pickup_scrub") AMS.Audio.scrub();
              else AMS.Audio.drop();
              spawnParticles(t.dropPos.x, t.dropPos.y, "#90e0ef", 14, 120, 5, 0.5);
              t.doneCount += 1;
              if (t.doneCount >= t.totalCount) completeCurrentTask();
            }
          };
        }
      }
      // Task items on the floor
      for (const item of t.items) {
        if (item.done) continue;
        if (Math.hypot(son.x - item.x, son.y - item.y) < 68) {
          if ((t.kind === "pickup_drop" || t.kind === "pickup_scrub") && !son.carrying) {
            return {
              key: "E",
              label: `Pick Up ${item.label}`,
              x: item.x,
              y: item.y,
              run: () => {
                item.done = true;
                son.carrying = t.carryType;
                AMS.Audio.pickup();
                spawnParticles(item.x, item.y, "#ffe066", 10, 100, 4, 0.4);
                spawnPopup(item.x, item.y - 25, `Take to ${t.dropLabel}!`, "#ffe066", 15);
              }
            };
          }
          if (t.kind === "tool_clean" && son.carrying === t.requiresTool) {
            return {
              key: "E",
              label: t.requiresTool === "broom" ? "Sweep!" : "Water!",
              x: item.x,
              y: item.y,
              run: () => {
                item.done = true;
                son.workingTimer = 0.55;
                if (t.requiresTool === "broom") {
                  AMS.Audio.sweep();
                  spawnParticles(item.x, item.y, "#e0c3a2", 14, 110, 5, 0.45);
                } else {
                  AMS.Audio.water();
                  spawnParticles(item.x, item.y, "#4fc3f7", 16, 120, 4.5, 0.5);
                }
                t.doneCount += 1;
                spawnPopup(item.x, item.y - 24, "SPARKLING!", "#26d07c", 16);
                if (t.doneCount >= t.totalCount) completeCurrentTask();
              }
            };
          }
          if (t.kind === "wipe_spots") {
            return {
              key: "E",
              label: `Clean ${item.label}`,
              x: item.x,
              y: item.y,
              run: () => {
                item.done = true;
                son.workingTimer = 0.5;
                AMS.Audio.scrub();
                spawnParticles(item.x, item.y, "#fff", 14, 120, 5, 0.45);
                t.doneCount += 1;
                spawnPopup(item.x, item.y - 24, "CLEAN!", "#26d07c", 16);
                if (t.doneCount >= t.totalCount) completeCurrentTask();
              }
            };
          }
        }
      }
    }

    // 2. Check Ball nearby
    if (Math.hypot(son.x - state.ball.x, son.y - state.ball.y) < 58) {
      return {
        key: "SPC",
        label: "Kick Ball!",
        x: state.ball.x,
        y: state.ball.y,
        run: () => kickBall()
      };
    }

    // 3. Check Apologize near Mom (when not already in mid-bonk)
    if (
      state.mom.state !== "AWAY" &&
      state.mom.state !== "PHONE" &&
      state.apologyCooldown <= 0 &&
      Math.hypot(son.x - state.mom.x, son.y - state.mom.y) < 105 &&
      state.anger > 10
    ) {
      return {
        key: "E",
        label: "Apologize (-6%)",
        x: state.mom.x,
        y: state.mom.y,
        run: () => apologize()
      };
    }

    // 4. Check Furniture Interactions (Activities + Hide + TV Toggle)
    let bestF = null;
    let bestDist = 66;
    for (const f of AMS.World.furniture) {
      if (!f.action) continue;
      const d = AMS.World.distToRect(son.x, son.y, f);
      if (d < bestDist) {
        bestDist = d;
        bestF = f;
      }
    }

    if (bestF) {
      const cx = bestF.x + bestF.w / 2;
      const cy = bestF.y + bestF.h / 2;
      if (bestF.action === "hide") {
        const spot = AMS.World.hideSpots.find(h => h.id === bestF.id);
        return {
          key: "E",
          label: `Hide in ${bestF.label}`,
          x: cx,
          y: cy,
          run: () => toggleHide(spot)
        };
      }
      if (bestF.action === "tv_toggle") {
        return {
          key: "E",
          label: state.tvOn ? "Turn OFF TV" : "Turn ON TV",
          x: cx,
          y: cy,
          run: () => {
            state.tvOn = !state.tvOn;
            AMS.Audio.tvToggle();
            spawnPopup(cx, cy - 30, state.tvOn ? "TV ON!" : "TV OFF (Sneaky!)", state.tvOn ? "#45a8ff" : "#26d07c", 15);
            if (state.tvOn) sonSay(pick(CFG.SON_LINES.tv), 2.2);
          }
        };
      }
      if (bestF.action === "tv") {
        return {
          key: "E",
          label: son.activity === "tv" ? "Stop TV" : "Watch Movie",
          x: cx,
          y: cy,
          run: () => startActivity("tv", true)
        };
      }
      if (bestF.action === "snacks") {
        return {
          key: "E",
          label: "Eat Biscuits!",
          x: cx,
          y: cy,
          run: () => burstSnack(cx, cy)
        };
      }
      if (bestF.action === "games") {
        return {
          key: "E",
          label: son.activity === "games" ? "Stop Gaming" : "Play Video Games",
          x: cx,
          y: cy,
          run: () => startActivity("games")
        };
      }
      if (bestF.action === "sleep") {
        return {
          key: "E",
          label: son.activity === "sleep" ? "Wake Up" : "Take a Nap",
          x: cx,
          y: cy,
          run: () => startActivity("sleep")
        };
      }
      if (bestF.action === "dance") {
        return {
          key: "E",
          label: son.activity === "dance" ? "Stop Dancing" : "Dance Party!",
          x: cx,
          y: cy,
          run: () => startActivity("dance")
        };
      }
    }

    return null;
  }

  function startActivity(type, toggleTV = false) {
    const son = state.son;
    if (son.activity === type) {
      son.activity = null;
      if (type === "games") state.gamingActive = false;
      return;
    }
    son.activity = type;
    son.activityTimer = 0;
    state.stats.funActivities += 1;
    state.score += 30;
    if (type === "tv" && toggleTV) {
      state.tvOn = true;
      AMS.Audio.tvToggle();
      sonSay(pick(CFG.SON_LINES.tv), 2.5);
    } else if (type === "games") {
      state.gamingActive = true;
      AMS.Audio.gameBlip();
      sonSay(pick(CFG.SON_LINES.games), 2.5);
    } else if (type === "sleep") {
      AMS.Audio.snore();
      sonSay(pick(CFG.SON_LINES.sleep), 2.4);
    } else if (type === "dance") {
      AMS.Audio.danceBeat();
      sonSay(pick(CFG.SON_LINES.dance), 2.4);
    }
    spawnPopup(son.x, son.y - 48, "+FUN!", "#26d07c", 18);
  }

  function burstSnack(x, y) {
    const son = state.son;
    son.activity = "snacks";
    son.activityTimer = 1.6;
    state.stats.funActivities += 1;
    state.score += 35;
    addFun(13);
    addAnger(4);
    AMS.Audio.snack();
    spawnParticles(son.x, son.y - 26, "#d99b52", 10, 95, 4, 0.5);
    spawnPopup(son.x, son.y - 50, "+13 FUN • CRUNCH!", "#26d07c", 17);
    sonSay(pick(CFG.SON_LINES.snacks), 2.4);
  }

  function apologize() {
    state.apologyCooldown = 12;
    addAnger(-6);
    addFun(-2);
    AMS.Audio.apology();
    sonSay(pick(CFG.SON_LINES.apology), 2.4);
    momSay(pick(CFG.MOM_LINES.apology), 2.4);
    spawnPopup(state.mom.x, state.mom.y - 55, "-6% ANGER", "#26d07c", 18);
  }

  function toggleHide(spot) {
    if (!spot) return;
    const son = state.son;
    if (son.hiddenSpot) {
      son.x = son.hiddenSpot.exitX;
      son.y = son.hiddenSpot.exitY;
      son.hiddenSpot = null;
      AMS.Audio.hide();
      return;
    }
    const momCanSeeDirect =
      state.mom.state !== "AWAY" &&
      state.mom.state !== "PHONE" &&
      Math.hypot(state.mom.x - son.x, state.mom.y - son.y) < 135 &&
      AMS.World.hasLineOfSight(state.mom.x, state.mom.y, son.x, son.y);

    son.activity = null;
    son.hiddenSpot = spot;
    son.hiddenTimer = 0;
    AMS.Audio.hide();
    sonSay(pick(CFG.SON_LINES.hide), 2.0);
    spawnParticles(spot.x, spot.y, "#fff", 10, 80, 5, 0.45);

    if (state.mom.state === "CHASE" && !momCanSeeDirect) {
      state.mom.state = "CONFUSED";
      state.mom.stateTimer = 3.5;
      state.stats.escapes += 1;
      state.score += 110;
      addFun(10);
      addAnger(state.hideBonusTimer > 0 ? -9 : -4);
      momSay(pick(CFG.MOM_LINES.confused), 2.8);
      spawnPopup(spot.x, spot.y - 45, "ESCAPED! +10 FUN", "#26d07c", 18);
      AMS.Audio.escape();
    } else if (momCanSeeDirect && state.mom.state === "CHASE") {
      showToast("😱", "Mom saw you jump in there!", "bad");
    }
  }

  function kickBall() {
    const son = state.son;
    const ball = state.ball;
    const dx = ball.x - son.x;
    const dy = ball.y - son.y;
    const len = Math.hypot(dx, dy) || 1;
    ball.vx = (dx / len) * CFG.BALL_KICK_SPEED + son.vx * 0.35;
    ball.vy = (dy / len) * CFG.BALL_KICK_SPEED + son.vy * 0.35;
    AMS.Audio.ballKick();
    addFun(7);
    state.stats.funActivities += 1;
    state.score += 25;
    const room = AMS.World.getRoomAt(ball.x, ball.y);
    if (room.id !== "garden") {
      addAnger(4);
      spawnPopup(ball.x, ball.y - 24, "+7 FUN! (Careful!)", "#ffd24c", 16);
    } else {
      spawnPopup(ball.x, ball.y - 24, "GOAL!! +7 FUN", "#26d07c", 17);
    }
    sonSay(pick(CFG.SON_LINES.ball), 2.0);
    spawnParticles(ball.x, ball.y, "#fff", 8, 120, 4, 0.35);
  }

  function handleInteract() {
    if (state.mode !== "playing" || state.son.stunTimer > 0) return;
    AMS.Audio.unlock();
    const p = computePrompt();
    if (p) {
      p.run();
      return;
    }
    // Fallback quick apology if close enough
    if (state.apologyCooldown <= 0 && Math.hypot(state.son.x - state.mom.x, state.son.y - state.mom.y) < 120) {
      apologize();
    }
  }

  function handleAction() {
    if (state.mode !== "playing" || state.son.stunTimer > 0) return;
    AMS.Audio.unlock();
    if (state.son.hiddenSpot) {
      toggleHide(state.son.hiddenSpot);
      return;
    }
    // Kick ball if nearby!
    if (Math.hypot(state.son.x - state.ball.x, state.son.y - state.ball.y) < 68) {
      kickBall();
      return;
    }
    // Also trigger task prompt with Space for easy ergonomics
    const p = computePrompt();
    if (p && p.key === "E") {
      p.run();
      return;
    }
    // Otherwise toggle funny dance!
    startActivity("dance");
  }

  /* =====================================================
     UPDATE SON, BALL, AND MOM AI
     ===================================================== */
  function updateSon(dt) {
    const son = state.son;
    if (son.speechTimer > 0) son.speechTimer -= dt;
    if (son.workingTimer > 0) son.workingTimer -= dt;
    if (state.apologyCooldown > 0) state.apologyCooldown -= dt;

    if (son.hiddenSpot) {
      son.hiddenTimer += dt;
      son.speed = 0;
      if (state.hideBonusTimer > 0 && state.anger > 15) {
        addAnger(-1.5 * dt);
      }
      addFun(1.2 * dt); // Sneaky giggle!
      return;
    }

    if (son.stunTimer > 0) {
      son.stunTimer -= dt;
      son.speed = 0;
      return;
    }

    let mx = 0, my = 0;
    if (keys["KeyW"] || keys["ArrowUp"] || touchDir.up) my -= 1;
    if (keys["KeyS"] || keys["ArrowDown"] || touchDir.down) my += 1;
    if (keys["KeyA"] || keys["ArrowLeft"] || touchDir.left) mx -= 1;
    if (keys["KeyD"] || keys["ArrowRight"] || touchDir.right) mx += 1;

    const moving = mx !== 0 || my !== 0;
    const wantRun = (keys["ShiftLeft"] || keys["ShiftRight"] || touchRun) && moving && state.stamina > 2;
    son.sprinting = wantRun;

    if (wantRun) {
      state.stamina = Math.max(0, state.stamina - CFG.STAMINA_DRAIN * dt);
    } else {
      state.stamina = Math.min(100, state.stamina + CFG.STAMINA_REGEN * dt);
    }

    if (moving) {
      const len = Math.hypot(mx, my);
      mx /= len; my /= len;
      const spd = wantRun ? CFG.SON_RUN_SPEED : CFG.SON_WALK_SPEED;
      son.vx = mx * spd;
      son.vy = my * spd;
      son.x += son.vx * dt;
      son.y += son.vy * dt;
      son.speed = spd;
      if (Math.abs(mx) > 0.1) son.facingX = mx >= 0 ? 1 : -1;
      AMS.World.resolveCircleCollisions(son, CFG.SON_RADIUS);
      AMS.Audio.step(wantRun);

      // Cancel stationary activities when walking off
      if (son.activity && son.activity !== "snacks") {
        son.activity = null;
        state.gamingActive = false;
      }

      // Dust puffs when running
      if (wantRun && Math.random() < 0.35) {
        spawnParticles(son.x, son.y + 8, "rgba(255,255,255,0.7)", 1, 35, 5, 0.35);
      }
    } else {
      son.vx = 0;
      son.vy = 0;
      son.speed = 0;
    }

    // Continuous activity effects
    if (son.activity) {
      if (son.activity === "snacks") {
        son.activityTimer -= dt;
        if (son.activityTimer <= 0) son.activity = null;
      } else {
        son.activityTimer += dt;
        if (son.activity === "tv") {
          addFun(6.2 * dt);
          addAnger(state.mom.state === "AWAY" || state.mom.state === "PHONE" ? 0.6 * dt : 2.3 * dt);
        } else if (son.activity === "games") {
          addFun(7.5 * dt);
          addAnger(state.mom.state === "AWAY" || state.mom.state === "PHONE" ? 0.7 * dt : 2.6 * dt);
          if (Math.random() < 0.06) AMS.Audio.gameBlip();
        } else if (son.activity === "sleep") {
          addFun(5.2 * dt);
          addAnger(state.mom.state === "AWAY" || state.mom.state === "PHONE" ? 0.5 * dt : 2.1 * dt);
        } else if (son.activity === "dance") {
          addFun(6.8 * dt);
          addAnger(state.mom.state === "AWAY" || state.mom.state === "PHONE" ? 0.4 * dt : 2.0 * dt);
          if (Math.floor((son.activityTimer - dt) * 2.5) !== Math.floor(son.activityTimer * 2.5)) {
            AMS.Audio.danceBeat();
          }
        }
      }
    } else {
      // Gentle boredom drain if waiting without fun
      if (state.mom.state !== "CHASE") {
        addFun(-1.25 * dt);
      } else {
        // Adrenaline rush escaping Mom!
        addFun(1.5 * dt);
      }
    }

    // Running away from Mom in chase mode slowly ticks anger up (unless completing chores!)
    if (state.mom.state === "CHASE") {
      addAnger(0.7 * dt);
    }

    // Ignoring assigned task slowly raises anger
    if (state.task) {
      state.taskIgnoreTimer += dt;
      if (state.taskIgnoreTimer > 9) {
        const pressure = 1 + Math.min(1.0, state.elapsed / 180);
        addAnger(1.15 * pressure * dt);
      }
    }
  }

  function updateBall(dt) {
    const ball = state.ball;
    const son = state.son;
    if (ball.vaseCooldown > 0) ball.vaseCooldown -= dt;

    // Gentle auto-nudge when Son walks into the ball
    if (!son.hiddenSpot) {
      const dx = ball.x - son.x;
      const dy = ball.y - son.y;
      const dist = Math.hypot(dx, dy);
      if (dist < CFG.SON_RADIUS + ball.r && dist > 0.01) {
        const push = Math.max(150, son.speed * 1.15);
        ball.vx = (dx / dist) * push;
        ball.vy = (dy / dist) * push;
        AMS.Audio.ballBounce();
      }
    }

    if (Math.hypot(ball.vx, ball.vy) < 4) {
      ball.vx = 0;
      ball.vy = 0;
      return;
    }

    const prevX = ball.x;
    const prevY = ball.y;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    ball.rot += Math.hypot(ball.vx, ball.vy) * dt * 0.04;

    // Bounce off world walls & solid furniture
    const W = CFG.WORLD_W;
    const H = CFG.WORLD_H;
    if (ball.x < ball.r + 110 || ball.x > W - ball.r - 125) {
      ball.vx = -ball.vx * 0.78;
      ball.x = prevX;
      AMS.Audio.ballBounce();
    }
    if (ball.y < ball.r + 90 || ball.y > H - ball.r - 90) {
      ball.vy = -ball.vy * 0.78;
      ball.y = prevY;
      AMS.Audio.ballBounce();
    }

    for (const r of AMS.World.solidRects) {
      const cx = Math.max(r.x, Math.min(ball.x, r.x + r.w));
      const cy = Math.max(r.y, Math.min(ball.y, r.y + r.h));
      const dx = ball.x - cx;
      const dy = ball.y - cy;
      if (dx * dx + dy * dy < ball.r * ball.r) {
        // Did it smash the Coffee Table Vase?!
        if (r.src === "coffee_table" && !state.vaseBroken && Math.hypot(ball.vx, ball.vy) > 130) {
          breakVase(false);
        }
        if (Math.abs(dx) > Math.abs(dy)) ball.vx = -ball.vx * 0.78;
        else ball.vy = -ball.vy * 0.78;
        ball.x = prevX;
        ball.y = prevY;
        AMS.Audio.ballBounce();
        break;
      }
    }

    // Apply friction
    const f = Math.pow(CFG.BALL_FRICTION, dt * 60);
    ball.vx *= f;
    ball.vy *= f;
  }

  function getMomSpeed() {
    const ramp = 1 + Math.min(0.14, state.elapsed / 900);
    if (state.anger >= CFG.FURIOUS_THRESHOLD) return CFG.MOM_SPEED_FURIOUS * ramp;
    if (state.anger >= CFG.BROOM_THRESHOLD) return CFG.MOM_SPEED_VERY_ANGRY * ramp;
    if (state.anger >= CFG.CHASE_THRESHOLD) return CFG.MOM_SPEED_ANGRY * ramp;
    return CFG.MOM_SPEED_CALM;
  }

  function moveAlongPath(mom, tx, ty, speed, dt) {
    mom.pathTimer -= dt;
    if (mom.pathTimer <= 0 || mom.path.length === 0) {
      mom.path = AMS.Nav.findPath(mom.x, mom.y, tx, ty);
      mom.pathTimer = mom.state === "CHASE" ? 0.35 : 0.9;
    }

    const wp = mom.path[0] || { x: tx, y: ty };
    const dx = wp.x - mom.x;
    const dy = wp.y - mom.y;
    const dist = Math.hypot(dx, dy);

    if (dist < 18 && mom.path.length > 0) {
      mom.path.shift();
    }
    if (dist > 2) {
      mom.x += (dx / dist) * speed * dt;
      mom.y += (dy / dist) * speed * dt;
      mom.speed = speed;
      if (Math.abs(dx) > 4) mom.facingX = dx >= 0 ? 1 : -1;
      AMS.World.resolveCircleCollisions(mom, CFG.MOM_RADIUS);
    } else {
      mom.speed = 0;
    }
  }

  function updateMom(dt) {
    const mom = state.mom;
    const son = state.son;

    if (mom.speechTimer > 0) mom.speechTimer -= dt;
    if (mom.alertTimer > 0) mom.alertTimer -= dt;

    // Phone call or stepped outside!
    if (mom.state === "PHONE" || mom.state === "AWAY") {
      mom.speed = 0;
      mom.stateTimer -= dt;
      if (mom.stateTimer <= 0) {
        if (state.anger >= CFG.CHASE_THRESHOLD) enterChaseMode();
        else mom.state = "PATROL";
        mom.path = [];
        if (mom.state === "PATROL") {
          momSay("I'm back! Show me what you cleaned!", 2.8);
        }
      }
      return;
    }

    // Brief cooldown after catching son so player always escapes fairly!
    if (mom.state === "COOLDOWN") {
      mom.speed = 0;
      mom.stateTimer -= dt;
      if (mom.stateTimer <= 0) {
        mom.state = state.anger >= CFG.CHASE_THRESHOLD ? "CHASE" : "PATROL";
        mom.path = [];
      }
      return;
    }

    // Confused reaction when Son hides!
    if (mom.state === "CONFUSED") {
      mom.speed = 0;
      mom.stateTimer -= dt;
      if (mom.stateTimer <= 0) {
        mom.state = state.anger >= CFG.CHASE_THRESHOLD ? "PATROL" : "PATROL";
        mom.patrolIdx = (mom.patrolIdx + 1) % AMS.World.patrolPoints.length;
        mom.path = [];
      }
      return;
    }

    // Lecturing pose (hands on hips / pointing!)
    if (mom.state === "LECTURE") {
      mom.speed = 0;
      mom.facingX = son.x >= mom.x ? 1 : -1;
      mom.stateTimer -= dt;
      if (mom.stateTimer <= 0) {
        mom.state = state.anger >= CFG.CHASE_THRESHOLD ? "CHASE" : "PATROL";
      }
      return;
    }

    // Line-of-sight naughty check!
    const distToSon = Math.hypot(son.x - mom.x, son.y - mom.y);
    const seesSon = !son.hiddenSpot && distToSon < 340 && AMS.World.hasLineOfSight(mom.x, mom.y, son.x, son.y);

    if (seesSon) {
      son.lastSeenByMom = state.time;
      if (son.activity && mom.state !== "CHASE") {
        // Caught red-handed slacking off!
        const act = son.activity;
        son.activity = null;
        if (act === "games") state.gamingActive = false;
        addAnger(act === "sleep" ? 9 : 7);
        momSay(pick(CFG.MOM_LINES[act] || CFG.MOM_LINES.chase), 3.0);
        mom.pose = Math.random() < 0.5 ? "hips" : "point";
        if (state.anger < CFG.CHASE_THRESHOLD) {
          mom.state = "LECTURE";
          mom.stateTimer = 2.0;
          return;
        }
      }
    }

    // Transition to chase automatically at 25%+ anger (unless Son stays hidden during confusion)
    if (state.anger >= CFG.CHASE_THRESHOLD && mom.state !== "CHASE" && !son.hiddenSpot) {
      enterChaseMode();
    }

    if (mom.state === "CHASE") {
      // Update prop dynamically with anger tier
      mom.prop = state.anger >= CFG.BROOM_THRESHOLD ? "broom" : "slipper";

      // If Son is hidden, Mom goes to last known area or wanders confused
      const targetX = son.hiddenSpot ? (son.hiddenSpot.exitX) : son.x;
      const targetY = son.hiddenSpot ? (son.hiddenSpot.exitY) : son.y;
      moveAlongPath(mom, targetX, targetY, getMomSpeed(), dt);

      // Catch check!
      if (!son.hiddenSpot && distToSon < CFG.CATCH_RANGE) {
        onMomCatchSon();
      } else if (son.hiddenSpot && Math.hypot(mom.x - targetX, mom.y - targetY) < 42) {
        mom.state = "CONFUSED";
        mom.stateTimer = 3.0;
        momSay(pick(CFG.MOM_LINES.confused), 2.5);
      }
      return;
    }

    if (mom.state === "INVESTIGATE" && mom.investigatePos) {
      moveAlongPath(mom, mom.investigatePos.x, mom.investigatePos.y, CFG.MOM_SPEED_CALM + 35, dt);
      mom.stateTimer -= dt;
      if (mom.stateTimer <= 0 || Math.hypot(mom.x - mom.investigatePos.x, mom.y - mom.investigatePos.y) < 40) {
        mom.state = "PATROL";
        mom.investigatePos = null;
      }
      return;
    }

    // Default PATROL across all 5 rooms
    mom.prop = null;
    const wp = AMS.World.patrolPoints[mom.patrolIdx];
    moveAlongPath(mom, wp.x, wp.y, CFG.MOM_SPEED_CALM, dt);
    if (Math.hypot(mom.x - wp.x, mom.y - wp.y) < 38) {
      mom.patrolIdx = (mom.patrolIdx + 1) % AMS.World.patrolPoints.length;
      mom.path = [];
      // Quick TV check when Mom strolls through Living Room
      if (wp.room === "living" && state.tvOn && state.mode === "playing") {
        state.tvOn = false;
        addAnger(8);
        AMS.Audio.tvToggle();
        momSay(pick(CFG.MOM_LINES.tv), 3.0);
        showToast("📺", "Mom caught the TV left ON! (+8% Anger)", "bad");
      }
    }
  }

  function onMomCatchSon() {
    const mom = state.mom;
    const son = state.son;
    state.stats.caughtCount += 1;
    AMS.Audio.bonk();
    shakeScreen(15);

    spawnParticles(son.x, son.y - 20, "#ffbe0b", 16, 170, 6, 0.55);
    spawnParticles(son.x, son.y - 20, "#ff3b4e", 12, 140, 5, 0.5);
    spawnPopup(son.x, son.y - 60, "BONK!!", "#ff3b4e", 30);

    son.stunTimer = CFG.CATCH_STUN_TIME;
    son.activity = null;
    state.gamingActive = false;

    // Push son slightly away so chase resumes cleanly
    const dx = son.x - mom.x;
    const dy = son.y - mom.y;
    const len = Math.hypot(dx, dy) || 1;
    son.x += (dx / len) * 58;
    son.y += (dy / len) * 58;
    AMS.World.resolveCircleCollisions(son, CFG.SON_RADIUS);

    mom.state = "COOLDOWN";
    mom.stateTimer = CFG.CATCH_COOLDOWN;
    mom.pose = "point";
    momSay(pick(CFG.MOM_LINES.catch), 2.8);
    sonSay(pick(CFG.SON_LINES.caught), 2.2);
    showToast("🩴", `BONK! Caught by Mom! (+${CFG.CATCH_ANGER_ADD}% Anger, -${CFG.CATCH_FUN_DROP}% Fun)`, "bad");

    addFun(-CFG.CATCH_FUN_DROP);
    addAnger(CFG.CATCH_ANGER_ADD);
  }

  function updateEffects(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.y += pop.vy * dt;
      pop.vy *= 0.95;
      pop.life -= dt;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }
    if (state.cam.shake > 0) {
      state.cam.shake = Math.max(0, state.cam.shake - dt * 36);
      state.cam.shakeX = (Math.random() - 0.5) * 2 * state.cam.shake;
      state.cam.shakeY = (Math.random() - 0.5) * 2 * state.cam.shake;
    } else {
      state.cam.shakeX = 0;
      state.cam.shakeY = 0;
    }
  }

  function updateCamera(dt) {
    const cam = state.cam;
    if (state.mode === "menu") {
      // Wide lively showcase of the entire house behind the menu!
      const fitX = vw / (CFG.WORLD_W * 0.95);
      const fitY = vh / (CFG.WORLD_H * 0.95);
      cam.zoom = clamp(Math.min(fitX, fitY), 0.55, 1.05);
      cam.x = CFG.WORLD_W * 0.5 + Math.sin(state.time * 0.25) * 55;
      cam.y = CFG.WORLD_H * 0.5 + Math.cos(state.time * 0.2) * 30;
      return;
    }
    // Play zoom tailored nicely for desktop & mobile
    const targetZoom = clamp(Math.min(vw / 960, vh / 640), 0.72, 1.15);
    cam.zoom += (targetZoom - cam.zoom) * Math.min(1, dt * 6);

    const lookX = state.son.hiddenSpot ? state.son.hiddenSpot.x : state.son.x + state.son.vx * 0.14;
    const lookY = state.son.hiddenSpot ? state.son.hiddenSpot.y : state.son.y + state.son.vy * 0.14;
    cam.x += (lookX - cam.x) * Math.min(1, dt * 7);
    cam.y += (lookY - cam.y) * Math.min(1, dt * 7);

    // Clamp camera nicely so outer edges don't show huge empty void
    const halfW = (vw * 0.5) / cam.zoom;
    const halfH = (vh * 0.5) / cam.zoom;
    if (CFG.WORLD_W > halfW * 2) {
      cam.x = clamp(cam.x, halfW - 15, CFG.WORLD_W - halfW + 15);
    } else {
      cam.x = CFG.WORLD_W * 0.5;
    }
    if (CFG.WORLD_H > halfH * 2) {
      cam.y = clamp(cam.y, halfH - 15, CFG.WORLD_H - halfH + 15);
    } else {
      cam.y = CFG.WORLD_H * 0.5;
    }
  }

  /* =====================================================
     HUD SYNC
     ===================================================== */
  function syncHUD() {
    if (state.mode !== "playing") return;
    const anger = Math.round(state.anger);
    const fun = Math.round(state.fun);

    $("anger-value").textContent = `${anger}%`;
    $("anger-fill").style.width = `${anger}%`;
    $("fun-value").textContent = `${fun}%`;
    $("fun-fill").style.width = `${fun}%`;

    const angerCard = $("anger-card");
    const vig = $("anger-vignette");
    if (anger >= CFG.FURIOUS_THRESHOLD) {
      $("mom-mood-icon").textContent = "🤬";
      $("mom-state-badge").textContent = "FURIOUS MODE!";
      angerCard.classList.add("pulse-danger");
      vig.classList.remove("hidden");
      vig.classList.add("furious");
    } else if (anger >= CFG.BROOM_THRESHOLD) {
      $("mom-mood-icon").textContent = "😡";
      $("mom-state-badge").textContent = "BROOM CHASE!";
      angerCard.classList.add("pulse-danger");
      vig.classList.remove("hidden");
      vig.classList.remove("furious");
    } else if (anger >= CFG.CHASE_THRESHOLD) {
      $("mom-mood-icon").textContent = "😠";
      $("mom-state-badge").textContent = "SLIPPER CHASE";
      angerCard.classList.remove("pulse-danger");
      vig.classList.add("hidden");
    } else {
      $("mom-mood-icon").textContent = state.mom.state === "PHONE" ? "📞" : (state.mom.state === "AWAY" ? "🛒" : "🙂");
      $("mom-state-badge").textContent = state.mom.state === "PHONE" ? "ON PHONE" : (state.mom.state === "AWAY" ? "AWAY" : "CALM");
      angerCard.classList.remove("pulse-danger");
      vig.classList.add("hidden");
    }

    $("son-mood-icon").textContent = state.mom.state === "CHASE" ? "😱" : (fun >= 70 ? "😄" : (fun >= 35 ? "🙂" : "😩"));
    $("son-state-badge").textContent = state.son.hiddenSpot
      ? "HIDING"
      : (state.son.activity ? state.son.activity.toUpperCase() : (state.mom.state === "CHASE" ? "RUNNING!" : "FREE"));

    // Timer & Score
    if (state.challengeMode) {
      const rem = Math.max(0, CFG.CHALLENGE_DURATION - state.elapsed);
      $("hud-timer").textContent = formatTime(rem);
      $("hud-mode-tag").textContent = "3-MIN CHALLENGE";
    } else {
      $("hud-timer").textContent = formatTime(state.elapsed);
      $("hud-mode-tag").textContent = "ENDLESS";
    }
    $("hud-score").textContent = `${Math.round(state.score).toLocaleString()} PTS`;
    $("hud-room-tag").textContent = AMS.World.getRoomAt(state.son.x, state.son.y).name;

    // Chore card
    if (state.task) {
      $("task-card").classList.remove("hidden");
      $("task-title").textContent = state.task.title;
      $("task-hint").textContent = state.task.hint;
      $("task-count").textContent = `${state.task.doneCount}/${state.task.totalCount}`;
      $("task-bar-fill").style.width = `${(state.task.doneCount / state.task.totalCount) * 100}%`;
    } else {
      $("task-title").textContent = "Chill... next chore soon!";
      $("task-hint").textContent = "Grab quick fun before Mom calls!";
      $("task-count").textContent = "✓";
      $("task-bar-fill").style.width = "100%";
    }

    // Carrying & quick stats
    const carryPill = $("carry-pill");
    if (state.son.carrying) {
      carryPill.classList.remove("hidden");
      $("carry-name").textContent = state.son.carrying.replace("_", " ").toUpperCase();
    } else {
      carryPill.classList.add("hidden");
    }
    $("stamina-fill").style.width = `${state.stamina}%`;
    $("stat-tasks").textContent = state.stats.tasksDone;
    $("stat-fun-acts").textContent = state.stats.funActivities;
    $("stat-caught").textContent = state.stats.caughtCount;

    // Dynamic interact button label
    $("lbl-interact").textContent = state.prompt ? state.prompt.label.split(" ")[0].toUpperCase() : "USE";
    $("lbl-action").textContent = Math.hypot(state.son.x - state.ball.x, state.son.y - state.ball.y) < 68 ? "KICK" : "DANCE";
  }

  /* =====================================================
     GAME LOOP
     ===================================================== */
  function stepDemo(dt) {
    // Lively main-menu background animation!
    state.demoTimer += dt;
    const son = state.son;
    const mom = state.mom;
    // Son dances or jogs in living room loop
    son.x = 860 + Math.cos(state.time * 0.9) * 115;
    son.y = 585 + Math.sin(state.time * 1.6) * 28;
    son.facingX = -Math.sin(state.time * 0.9) >= 0 ? 1 : -1;
    son.speed = 110;
    son.activity = (Math.floor(state.time / 4) % 2 === 0) ? "dance" : null;
    if (Math.random() < 0.008) sonSay(pick(CFG.SON_LINES.start), 2.2);
    if (Math.random() < 0.008) momSay(pick(CFG.MOM_LINES.chase), 2.2);
    state.tvOn = true;

    const wp = AMS.World.patrolPoints[mom.patrolIdx];
    moveAlongPath(mom, wp.x, wp.y, 130, dt);
    if (Math.hypot(mom.x - wp.x, mom.y - wp.y) < 40) {
      mom.patrolIdx = (mom.patrolIdx + 1) % AMS.World.patrolPoints.length;
      mom.path = [];
    }
    state.anger = 32 + Math.sin(state.time * 0.8) * 18;
    mom.prop = state.anger >= 42 ? "broom" : "slipper";
  }

  function tick(ts) {
    if (!lastFrame) lastFrame = ts;
    const dt = Math.min(0.05, (ts - lastFrame) / 1000);
    lastFrame = ts;

    if (state) {
      if (state.mode !== "paused") {
        state.time += dt;
        if (state.mode === "menu") {
          stepDemo(dt);
          updateEffects(dt);
          updateCamera(dt);
        } else if (state.mode === "playing") {
          state.elapsed += dt;
          if (state.hideBonusTimer > 0) state.hideBonusTimer -= dt;
          if (!state.task && state.nextTaskTimer > 0) {
            state.nextTaskTimer -= dt;
            if (state.nextTaskTimer <= 0) assignNewTask(false);
          }

          // Score ticks from keeping low anger + high fun!
          const balanceBonus = ((100 - state.anger) * 0.08 + state.fun * 0.11);
          state.score += balanceBonus * dt;
          state.angerSamples += 1;
          state.angerSum += state.anger;
          state.funSamples += 1;
          state.funSum += state.fun;

          // Challenge win check!
          if (state.challengeMode && state.elapsed >= CFG.CHALLENGE_DURATION) {
            triggerGameOver(true);
          }

          // Random event cadence speeds up gently over time
          state.eventTimer -= dt;
          if (state.eventTimer <= 0) {
            AMS.Events.triggerRandom({
              getState: () => state,
              addAnger,
              addFun,
              momSay,
              sonSay,
              toast: showToast,
              spawnPopup,
              breakVase,
              assignNewTask
            });
            const minGap = Math.max(11, 20 - state.elapsed / 35);
            state.eventTimer = minGap + Math.random() * 8;
          }

          updateSon(dt);
          updateBall(dt);
          updateMom(dt);
          state.prompt = computePrompt();
          updateEffects(dt);
          updateCamera(dt);
        } else if (state.mode === "gameover") {
          updateEffects(dt);
          updateCamera(dt);
        }
      }

      AMS.Renderer.draw(ctx, vw, vh, state);

      if (state.mode === "playing" && ts - lastHudSync > 80) {
        syncHUD();
        lastHudSync = ts;
      }
    }

    rafId = requestAnimationFrame(tick);
  }

  /* =====================================================
     GAME STATE TRANSITIONS
     ===================================================== */
  function startGame() {
    AMS.Audio.unlock();
    AMS.Audio.click();
    state = createInitialState("playing");
    assignNewTask(false);
    sonSay(pick(CFG.SON_LINES.start), 2.5);
    $("menu-overlay").classList.add("hidden");
    $("pause-overlay").classList.add("hidden");
    $("gameover-overlay").classList.add("hidden");
    $("hud-top").classList.remove("hidden");
    $("hud-task-bar").classList.remove("hidden");
    $("hud-bottom").classList.remove("hidden");
    syncHUD();
  }

  function togglePause() {
    if (!state || (state.mode !== "playing" && state.mode !== "paused")) return;
    AMS.Audio.click();
    if (state.mode === "playing") {
      state.mode = "paused";
      $("pause-overlay").classList.remove("hidden");
    } else {
      state.mode = "playing";
      $("pause-overlay").classList.add("hidden");
    }
  }

  function goToMenu() {
    AMS.Audio.click();
    state = createInitialState("menu");
    updateMenuRecords();
    $("hud-top").classList.add("hidden");
    $("hud-task-bar").classList.add("hidden");
    $("hud-bottom").classList.add("hidden");
    $("anger-vignette").classList.add("hidden");
    $("pause-overlay").classList.add("hidden");
    $("gameover-overlay").classList.add("hidden");
    $("menu-overlay").classList.remove("hidden");
  }

  function triggerGameOver(victory) {
    if (!state || state.mode === "gameover") return;
    state.mode = "gameover";
    $("anger-vignette").classList.add("hidden");

    const avgAnger = state.angerSamples ? state.angerSum / state.angerSamples : 50;
    const avgFun = state.funSamples ? state.funSum / state.funSamples : 50;
    const finalScore = Math.round(
      state.score +
      state.stats.tasksDone * 120 +
      state.stats.escapes * 80 +
      avgFun * 4 +
      (100 - avgAnger) * 4 +
      (victory ? 500 : 0)
    );
    const { isNew } = saveRecords(finalScore, state.elapsed);

    if (victory) {
      AMS.Audio.victory();
      $("go-banner").textContent = "🏆 SURVIVED 3 MINUTES!";
      $("go-banner").className = "go-banner win";
      $("go-title").textContent = "Ultimate Mischief Master!";
      $("go-quote").textContent = "\"Wait... you actually finished your chores AND had fun?!\"";
      $("go-illustration").textContent = "🎉 😎 🎮  😮 Mom";
    } else {
      AMS.Audio.gameOver();
      $("go-banner").textContent = "🩴 GROUNDED!";
      $("go-banner").className = "go-banner";
      $("go-title").textContent = "Mom Reached 100% Anger!";
      $("go-quote").textContent = `"${pick(CFG.MOM_LINES.gameOver)}"`;
      $("go-illustration").textContent = "🤬🧹  💨  😭";
    }

    $("sum-score").textContent = finalScore.toLocaleString();
    $("sum-time").textContent = formatTime(state.elapsed);
    $("sum-tasks").textContent = state.stats.tasksDone;
    $("sum-fun-acts").textContent = state.stats.funActivities;
    $("sum-caught").textContent = state.stats.caughtCount;
    $("sum-escapes").textContent = state.stats.escapes;
    $("sum-max-fun").textContent = `${state.stats.maxFun}%`;
    $("sum-min-anger").textContent = `${state.stats.minAnger}%`;
    $("new-record-pill").classList.toggle("hidden", !isNew);
    $("gameover-overlay").classList.remove("hidden");
    updateMenuRecords();
  }

  /* =====================================================
     EVENT LISTENERS
     ===================================================== */
  function bindEvents() {
    window.addEventListener("resize", resize);

    window.addEventListener("keydown", e => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
        e.preventDefault();
      }
      keys[e.code] = true;
      if (e.repeat) return;

      if (e.code === "Escape") togglePause();
      else if (e.code === "KeyM") syncSoundUI(AMS.Audio.toggleMute());
      else if (e.code === "KeyE") handleInteract();
      else if (e.code === "Space") handleAction();
      else if (e.code === "KeyR" && state && state.mode === "gameover") startGame();
    });

    window.addEventListener("keyup", e => {
      keys[e.code] = false;
    });

    // Mode selector
    document.querySelectorAll(".mode-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        AMS.Audio.click();
        selectedMode = btn.dataset.mode;
        document.querySelectorAll(".mode-btn").forEach(b => b.classList.toggle("active", b === btn));
      });
    });

    // Main menu buttons
    $("btn-play").addEventListener("click", startGame);
    $("btn-howto").addEventListener("click", () => {
      AMS.Audio.click();
      $("howto-overlay").classList.remove("hidden");
    });
    $("btn-howto-close").addEventListener("click", () => {
      AMS.Audio.click();
      $("howto-overlay").classList.add("hidden");
    });

    // Pause / Gameover buttons
    $("btn-pause").addEventListener("click", togglePause);
    $("btn-resume").addEventListener("click", togglePause);
    $("btn-restart-pause").addEventListener("click", startGame);
    $("btn-menu-pause").addEventListener("click", goToMenu);
    $("btn-play-again").addEventListener("click", startGame);
    $("btn-gameover-menu").addEventListener("click", goToMenu);

    // Sound buttons
    $("btn-sound").addEventListener("click", () => syncSoundUI(AMS.Audio.toggleMute()));
    $("btn-menu-sound").addEventListener("click", () => syncSoundUI(AMS.Audio.toggleMute()));

    // On-screen D-pad
    document.querySelectorAll(".dpad-btn").forEach(btn => {
      const dir = btn.dataset.dir;
      const set = val => {
        touchDir[dir] = val;
        btn.classList.toggle("active", val);
      };
      btn.addEventListener("pointerdown", e => { e.preventDefault(); AMS.Audio.unlock(); set(true); });
      btn.addEventListener("pointerup", () => set(false));
      btn.addEventListener("pointerleave", () => set(false));
      btn.addEventListener("pointercancel", () => set(false));
    });

    // On-screen Action buttons
    $("btn-interact").addEventListener("pointerdown", e => { e.preventDefault(); handleInteract(); });
    $("btn-action").addEventListener("pointerdown", e => { e.preventDefault(); handleAction(); });
    const runBtn = $("btn-run");
    runBtn.addEventListener("pointerdown", e => { e.preventDefault(); touchRun = true; runBtn.classList.add("active"); });
    runBtn.addEventListener("pointerup", () => { touchRun = false; runBtn.classList.remove("active"); });
    runBtn.addEventListener("pointerleave", () => { touchRun = false; runBtn.classList.remove("active"); });
    runBtn.addEventListener("pointercancel", () => { touchRun = false; runBtn.classList.remove("active"); });
  }

  function syncSoundUI(muted) {
    $("btn-sound").textContent = muted ? "🔇" : "🔊";
    $("btn-menu-sound").textContent = muted ? "🔇 Sound OFF" : "🔊 Sound ON";
  }

  function init() {
    resize();
    updateMenuRecords();
    bindEvents();
    state = createInitialState("menu");
    rafId = requestAnimationFrame(tick);
  }

  init();

  return {
    getSonCarrying: () => state && state.son ? state.son.carrying : null,
    getState: () => state
  };
})();
