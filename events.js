/* =====================================================
   ANGRY MOM SIMULATOR - Funny Random Event Engine
   ===================================================== */
window.AMS = window.AMS || {};

AMS.Events = (function () {
  function triggerRandom(api) {
    const state = api.getState();
    const mom = state.mom;
    const son = state.son;

    // Don't interrupt an existing phone call or Mom-away window
    if (mom.state === "PHONE" || mom.state === "AWAY") return;

    const pool = [
      "enter_room",
      "snack_wrapper",
      "phone_call",
      "check_bedroom",
      "hide_bonus",
      "mom_leaves",
      "surprise_task"
    ];
    if (state.tvOn) pool.push("found_tv", "found_tv");
    if (son.activity === "sleep") pool.push("found_sleeping", "found_sleeping");
    if (!state.vaseBroken && Math.random() < 0.35) pool.push("ball_accident");

    const ev = pool[Math.floor(Math.random() * pool.length)];

    switch (ev) {
      case "enter_room": {
        const room = AMS.World.getRoomAt(son.x, son.y);
        mom.investigatePos = { x: son.x, y: son.y };
        if (mom.state !== "CHASE") {
          mom.state = "INVESTIGATE";
          mom.stateTimer = 4.5;
        }
        api.momSay(`Surprise check in the ${room.name}!`);
        api.toast("👀", `Mom is checking the ${room.name}!`, "bad");
        api.spawnPopup(mom.x, mom.y - 60, "!", "#ff3b4e", 26);
        break;
      }

      case "snack_wrapper": {
        state.wrapperClue = { x: 845 + Math.random() * 140, y: 205 + Math.random() * 65 };
        api.addAnger(8);
        api.momSay("Who ate all the biscuits?!");
        api.toast("🍪", "Mom found an empty biscuit wrapper! (+8% Anger)", "bad");
        api.spawnPopup(state.wrapperClue.x, state.wrapperClue.y - 20, "+8% ANGER", "#ff3b4e", 16);
        break;
      }

      case "found_tv": {
        api.addAnger(10);
        api.momSay("Who left this TV ON?! Electricity isn't free!");
        api.toast("📺", "Mom spotted the TV still ON! (+10% Anger)", "bad");
        state.tvOn = false;
        AMS.Audio.tvToggle();
        break;
      }

      case "found_sleeping": {
        api.addAnger(11);
        son.activity = null;
        api.momSay("WAKE UP! Is this a five-star hotel?!");
        api.sonSay("I was testing the sofa!");
        api.toast("😴", "Caught napping! (+11% Anger)", "bad");
        AMS.Audio.chaseStart();
        break;
      }

      case "ball_accident": {
        // Trigger a funny oopsie near the vase!
        api.breakVase(true);
        break;
      }

      case "phone_call": {
        mom.state = "PHONE";
        mom.stateTimer = 9.0;
        mom.path = [];
        mom.speed = 0;
        api.momSay("Oh hi sister! Wait, really?!");
        api.sonSay("YES! Phone call = party time!");
        api.toast("📞", "Mom got a phone call! (9s free fun or chore window!)", "good");
        AMS.Audio.phoneRing();
        break;
      }

      case "check_bedroom": {
        mom.investigatePos = { x: 400, y: 295 };
        if (mom.state !== "CHASE") {
          mom.state = "INVESTIGATE";
          mom.stateTimer = 5;
        }
        api.momSay("I'm inspecting your bedroom right now!");
        api.toast("🛏️", "Mom is heading to check the Bedroom!", "funny");
        break;
      }

      case "hide_bonus": {
        state.hideBonusTimer = 10;
        api.toast("🥷", "Stealth window! Hiding cools Mom down faster!", "good");
        api.sonSay("Ninja time!");
        break;
      }

      case "mom_leaves": {
        mom.state = "AWAY";
        mom.stateTimer = 8.5;
        api.addAnger(-6);
        api.sonSay("She left for groceries! DISCO TIME!");
        api.toast("🛒", "Mom stepped outside for 8.5s! FREE FUN TIME!", "good");
        AMS.Audio.escape();
        break;
      }

      case "surprise_task": {
        api.assignNewTask(true);
        api.addAnger(5);
        api.momSay("Change of plans! Do THIS chore right now!");
        api.toast("📋", "Mom suddenly switched your chore! (+5% Anger)", "funny");
        break;
      }
    }
  }

  return { triggerRandom };
})();
