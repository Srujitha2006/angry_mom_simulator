/* =====================================================
   ANGRY MOM SIMULATOR - Game Config & Content Data
   ===================================================== */
window.AMS = window.AMS || {};

AMS.CONFIG = {
  WORLD_W: 1600,
  WORLD_H: 1040,
  GRID_SIZE: 40,
  CHALLENGE_DURATION: 180, // 3-minute survival challenge

  // Character physics
  SON_RADIUS: 20,
  MOM_RADIUS: 22,
  SON_WALK_SPEED: 215,
  SON_RUN_SPEED: 310,
  STAMINA_DRAIN: 38,     // per second
  STAMINA_REGEN: 24,     // per second

  // Mom speed tiers by anger (kept fair & escapable!)
  MOM_SPEED_CALM: 118,       // 0-24%
  MOM_SPEED_ANGRY: 180,      // 25-49%
  MOM_SPEED_VERY_ANGRY: 215, // 50-74%
  MOM_SPEED_FURIOUS: 244,    // 75-99%

  // Meter thresholds
  CHASE_THRESHOLD: 25,
  BROOM_THRESHOLD: 50,
  FURIOUS_THRESHOLD: 75,
  GAMEOVER_ANGER: 100,

  // Catch mechanic (non-graphic cartoon bonk)
  CATCH_RANGE: 48,
  CATCH_STUN_TIME: 1.25,
  CATCH_COOLDOWN: 2.8,
  CATCH_ANGER_ADD: 13,
  CATCH_FUN_DROP: 16,

  // Ball physics
  BALL_RADIUS: 13,
  BALL_FRICTION: 0.968,
  BALL_KICK_SPEED: 470,

  // Persistence
  STORAGE_KEY: "angry_mom_simulator_scores_v1",

  // Comic Dialogues
  MOM_LINES: {
    assign: [
      "Hey! Stop relaxing and do this chore!",
      "I have been asking you to wash those dishes!",
      "Did you hear me? Get to work right now!",
      "This house won't clean itself, mister!",
      "I give you 10 seconds to start that chore!"
    ],
    tv: [
      "Why are you watching TV? Didn't I tell you to clean?",
      "Who left this television ON?! Electricity isn't free!",
      "Turn off that cartoon this instant!"
    ],
    snacks: [
      "Who ate all the biscuits?!",
      "Hands out of the biscuit jar!",
      "I knew that empty wrapper was yours!"
    ],
    ball: [
      "STOP kicking that ball inside the house!",
      "NOT MY VASE! Come back here!",
      "Go outside if you want to play football!"
    ],
    sleep: [
      "WAKE UP! Is this a five-star hotel?!",
      "Sleeping on the sofa again?! Unbelievable!",
      "No naps until your chores are done!"
    ],
    games: [
      "Pause that video game right now!",
      "Eyes off the screen, hands on the broom!",
      "You're gaming while dishes pile up?!"
    ],
    dance: [
      "Stop shaking the floor and sweep it instead!",
      "You have energy to dance but NOT to clean?!"
    ],
    chase: [
      "Come here! I am not finished talking!",
      "Stop running around and do your work!",
      "You think I don't know what you're doing?",
      "Wait till I catch you with this slipper!",
      "DON'T RUN FROM YOUR MOTHER!"
    ],
    furious: [
      "THAT'S IT! WHERE IS MY BROOM?!",
      "OHHH, YOU ARE IN BIG TROUBLE NOW!",
      "I COUNT TO THREE! ONE... TWO...!",
      "NOBODY ESCAPES MOM!"
    ],
    catch: [
      "GOTCHA! What did I tell you?!",
      "BONK! Now go finish your chores!",
      "Caught red-handed, troublemaker!",
      "That's what happens when you don't listen!"
    ],
    confused: [
      "Wait... where did that boy go?!",
      "Huh? I swear he was right here!",
      "Come out, I know you're hiding!"
    ],
    phone: [
      "Oh hi sister! Yes, he's driving me crazy...",
      "Wait, really? She bought a new mixer?!",
      "Hold on, let me sit down for this gossip!"
    ],
    away: [
      "I'm grabbing groceries! DON'T move a muscle!",
      "Talking to the neighbor for a second — behave!"
    ],
    taskDone: [
      "Hmm... fine. Not bad! Keep it up.",
      "Finally! Was that so hard?",
      "Good job! Now stay out of trouble.",
      "Okay, okay, I'm calming down..."
    ],
    apology: [
      "Hmmph! Actions speak louder than 'sorry'!",
      "Fine, I accept that... now go clean!"
    ],
    gameOver: [
      "No TV, no biscuits, no games — straight to your room!",
      "That's it! You're washing dishes until next Tuesday!",
      "Hand over the controller! Grounded for a month!",
      "I warned you ten times! Slipper justice delivered!"
    ]
  },

  SON_LINES: {
    start: [
      "Hehe... time to chill!",
      "No chores today, only vibes!"
    ],
    tv: [
      "The television switched on by itself!",
      "Just five more minutes!",
      "Best movie ever!"
    ],
    snacks: [
      "I didn't eat the biscuits. They disappeared!",
      "Crunch crunch... Mom won't notice one more!",
      "Chef's secret taste test!"
    ],
    ball: [
      "GOALLL! Oops, dodge the vase!",
      "World Cup living room finals!"
    ],
    breakVase: [
      "UH OH!! RUN!!",
      "The wind knocked it over, I swear!",
      "I think glue can fix that... maybe?"
    ],
    sleep: [
      "I was testing the sofa!",
      "Power nap in progress... Zzz",
      "My eyes just needed resting!"
    ],
    games: [
      "Can't pause an online match, Mom!",
      "One last boss level!",
      "HEADSHOT! Oops, too loud!"
    ],
    dance: [
      "Mom can't see these sick moves!",
      "Disco time! ♪♫",
      "Best dancer in the house!"
    ],
    ignore: [
      "I was about to do it!",
      "Doing it in a minute, Mom!",
      "My hands are busy right now!"
    ],
    chase: [
      "AAAAH! NOT THE SLIPPER!",
      "ABORT! ABORT! SPRINT MODE!",
      "I'm too young to be grounded!",
      "SHE'S GOT THE BROOM!!"
    ],
    hide: [
      "Stealth mode: 1000 IQ!",
      "Shhh... she can't see me!",
      "I am one with the furniture."
    ],
    escape: [
      "WHOO! Juked her!",
      "Too fast for Mom!",
      "Freedom!!"
    ],
    caught: [
      "OW! My dignity!",
      "Okay okay I'm sorry!!",
      "Wait, I didn't even finish my biscuit!"
    ],
    chore: [
      "Ugh, chores are so boring...",
      "Fine, I'll clean ONE thing!",
      "Doing it, Mom, doing it!"
    ],
    taskDone: [
      "DONE! Now back to fun!",
      "Look Mom, sparkling clean!",
      "Whew! Anger crisis avoided!"
    ],
    apology: [
      "Sorry Mom! I'll be good!",
      "Forgive me? I'm doing the chore!"
    ]
  },

  TASK_TEMPLATES: [
    { id: "wash_dishes", title: "Wash dirty dishes", hint: "Kitchen: Take dirty plates to the sink & scrub", angerDrop: 20, funDrop: 9, difficulty: 1 },
    { id: "sweep_floor", title: "Sweep the floor", hint: "Grab Broom in Kitchen & sweep dusty spots", angerDrop: 21, funDrop: 10, difficulty: 1 },
    { id: "take_garbage", title: "Take out garbage", hint: "Kitchen Trash Bin → Garden Outdoor Bin", angerDrop: 19, funDrop: 8, difficulty: 1 },
    { id: "clean_bedroom", title: "Clean the bedroom", hint: "Pick up messy bedroom items → Laundry Basket", angerDrop: 20, funDrop: 9, difficulty: 1 },
    { id: "fold_clothes", title: "Fold clothes", hint: "Grab unfolded clothes → Wardrobe", angerDrop: 19, funDrop: 8, difficulty: 1 },
    { id: "arrange_books", title: "Arrange books", hint: "Pick up fallen books → Living Room Bookshelf", angerDrop: 18, funDrop: 8, difficulty: 1 },
    { id: "water_plants", title: "Water plants", hint: "Grab Watering Can in Garden → water dry plants", angerDrop: 21, funDrop: 7, difficulty: 2 },
    { id: "clean_kitchen", title: "Clean the kitchen", hint: "Wipe sticky biscuit spills in Kitchen", angerDrop: 20, funDrop: 9, difficulty: 2 },
    { id: "arrange_living", title: "Arrange the living room", hint: "Straighten cushions & remote around sofa", angerDrop: 18, funDrop: 8, difficulty: 2 },
    { id: "collect_toys", title: "Collect scattered toys", hint: "Pick up scattered toys → Living Room Toy Box", angerDrop: 22, funDrop: 9, difficulty: 2 }
  ]
};
