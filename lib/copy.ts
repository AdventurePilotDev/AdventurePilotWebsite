// Single source of truth for site copy — mirrors docs/copy-deck.md.
export const COPY = {
  HERO_STICKER: "End to End for All",
  HERO_SUB:
    "AdventurePilot has been carefully crafted and tuned to optimize your Openpilot experience with your favorite adventure vehicle.",
  CTA_PRIMARY: "Getting Started",
  CTA_SECONDARY: "What models should I use?",
  MODELS_TEASER_HEADING: "Models that work best with AdventurePilot",
  GS_STRIP_LINE:
    'Learn more about how to start using AdventurePilot. Click "Getting Started" to begin your new adventure.',
  BLOG_HEADING: "Latest Blog Posts",
  BLOG_EMPTY_HEADING: "This road isn't ready for you yet.",
  DISCORD_HEADING: "Find us on Discord",
  DISCORD_SUB:
    "Join the AdventurePilot Discord to chat with other users, share your experiences, or report bugs.",
  DISCORD_CTA: "AdventurePilot on Discord",
  DISCORD_URL: "https://discord.gg/eDteBxbte8",
  GITHUB_URL: "https://github.com/AdventurePilotDev/AdventurePilot",
  MODELS_INTRO:
    "Finding the right model can be hard. AdventurePilot contributors have spent countless hours driving different models. Their experiences can help inform what might work best for you, but we always encourage you to explore!",
  GS_INTRO:
    "Getting AdventurePilot onto your Comma 3x or Comma 4 is super easy.",

  BRANCH_DEV: {
    heading: "The preferred latest line",
    body: "Stable enough for most, with the latest bug fixes and enhancements.",
    install: "adventurepilotdev/dev",
    meta: "BRANCH · DEV · OPENPILOT 1.0",
  },
  BRANCH_STG: {
    heading: "Up-to-date and stable",
    body: "Reasonably current for those sensitive to change.",
    install: "adventurepilotdev/stg",
    meta: "BRANCH · STG · OPENPILOT 1.0",
  },
  BRANCH_REL: {
    heading: "The most stable line",
    body: "Updated less often — and misses out on a lot of the latest work.",
    install: "adventurepilotdev/rel",
    meta: "BRANCH · REL · OPENPILOT 1.0",
  },
  // ---- getting started: how to interact ----
  GS_INTERACT_KICKER: "Controls",
  GS_INTERACT_TITLE: "How to interact with AdventurePilot",
  GS_INTERACT_SUB:
    "The basics of engaging, disengaging, and adjusting your speed and driving personality. Note that pressing the brake pedal, by default, will always disengage AdventurePilot (unless you have changed this behavior yourself).",
  GS_INTERACT_GEAR: "Gear stalk",
  GS_INTERACT_WHEEL: "Wheel controls (not available on the base harness)",
  GS_INTERACT_TABS: {
    STALK: "Engage and Disengage AdventurePilot",
    STALK_MADS: "Engage and Disengage MADS",
    WHEEL_BUTTONS: "Adjust the Set Speed",
    WHEEL_SCROLL: "Cycle the Driving Personality",
  },
  GS_INTERACT_ALTS: {
    STALK:
      "Rivian gear stalk: tap down once to engage, hold up to disengage",
    STALK_MADS: "Rivian gear stalk: MADS activation",
    WHEEL_BUTTONS:
      "Steering wheel controls: tap or hold the left and right buttons to adjust set speed",
    WHEEL_SCROLL:
      "Knurled scroll wheel: scroll up or down to cycle driving personality",
  },

  // ---- getting started: recommended settings guide ----
  GS_SETTINGS_KICKER: "Settings Guide",
  GS_SETTINGS_TITLE: "Recommended settings",
  GS_SETTINGS_SUB:
    "Tell us what's in your car and we'll show what applies: recommended first, everything else below.",
  GS_SETTINGS_WIZARD_Q: "What harness is in your car?",
  GS_SETTINGS_WIZARD_HINT:
    "Pick your harness and the list narrows to what applies to it. You can change it any time.",
  GS_HARNESS_NAMES: {
    base: "Comma Base (Gen 1)",
    long: "Longitudinal (xnor)",
    angle: "Angle (xnor)",
  },
  GS_HARNESS_WHYS: {
    base: "About the Comma Base harness",
    long: "About the xnor longitudinal harness",
    angle: "About the xnor angle harness",
  },
  GS_SETTINGS_FILTERS: {
    rec: "Recommended",
    all: "All",
    speed: "Speed control",
    lane: "Lane, models & display",
    vehicle: "Vehicle-specific",
  },
  GS_SETTINGS_COLS: {
    setting: "Setting",
    branch: "Branch",
    does: "What it does",
    docs: "Docs",
  },
  GS_BRANCH_TAGS: {
    all: "ALL",
    dev: "dev today",
    "stg+dev": "stg + dev today",
  },
  GS_SETTINGS_EMPTY: {
    REC_NO_HARNESS: "Recommended settings depend on your harness. Pick one above.",
    NO_HARNESS: "These settings depend on your harness. Pick one above.",
    CAT_NO_MATCH: "No {cat} settings apply to the {harness} harness.",
    NOTHING: "Nothing to show for this filter.",
  },
  GS_SETTINGS_BASE_NOTE:
    "Gen 1 trucks on the dev branch with sunnypilot Longitudinal Control (Alpha) turned on also get the speed-control settings.",
  GS_SETTINGS_FOOT:
    "Features land on the dev branches first, then move to stg and rel once they've stabilized. A tag shows where each one lives today.",
  GS_SETTINGS_FOOT_LINK: "What's new in dev →",
  GS_SETTINGS_FOOT_LINK_URL:
    "https://github.com/AdventurePilotDev/AdventurePilot/blob/instructions/notice-dev-update-2026-12-20.md",
  GS_DOCS_BASE:
    "https://github.com/AdventurePilotDev/AdventurePilot/blob/instructions/",
  GS_PATH_TITLE: "How to adjust",
  GS_PATH_SRC:
    "Paths adapted from the AdventurePilot instructions docs. Screens are schematic; blurred items are neighbors, not literal placements.",

  // harness + MADS clarification modals (the "?" dots)
  GS_WHY: {
    base: {
      title: "Comma Base (Gen 1)",
      body:
        'If you purchased your Comma 3x/4 from shop.comma.ai directly and purchased your harness from Comma by selecting Rivian A, this is considered the "base" setup. With Openpilot 1.0, you can experience end-to-end driving, though this harness lacks blind spot awareness and steering wheel button controls.',
    },
    long: {
      title: "Longitudinal (xnor)",
      body:
        "The xnor longitudinal harness, superseded by the xnor angle harness. It brings blind spot awareness, set-speed adjustment via the right directional buttons, and personality adjustment via the right scroll wheel.",
    },
    angle: {
      title: "Angle (xnor)",
      body:
        "The xnor angle harness. Everything the longitudinal harness did, plus angle steering instead of torque, which means the car is more capable through turns.",
    },
    mads: {
      title: "MADS (Modular Assistive Driving System)",
      body:
        "MADS is lane centering on its own. Engage it from the gear stalk and the car keeps you centered in your lane, independent of cruise control: steering help without driving speed and distance.",
    },
  },

  // ---- referral placement (GS hero line + global footer link) ----
  REFERRAL_HERO_PRE:
    "Don't have a comma yet? Support AdventurePilot's development by ",
  REFERRAL_HERO_LINK: "using our referral",
  REFERRAL_HERO_POST:
    ", and get $50 off your purchase of a new Comma 4.",
  REFERRAL_FOOTER_LINK: "Get a Comma 4",
  REFERRAL_FOOTER_TITLE:
    "Referral link: supports AdventurePilot's development",

  COMMENTS: {
    HEADING: "Comments",
    NOTE: "note",
    NOTES: "notes",
    EMPTY: "No notes on this board yet.",
    SIGN_IN: "Sign in with GitHub to comment",
    PLACEHOLDER: "Add a note…",
    POST: "Post comment",
    REMAINING: "characters remaining",
    REMAINING_ONE: "character remaining",
    HIDE: "hide",
    RESTORE: "restore",
    HIDDEN: "hidden",
    TOAST_HIDDEN: "Comment hidden.",
    UNDO: "undo",
    ERR_LOAD: "Couldn't load comments.",
    ERR_POST: "Couldn't post — try again.",
    ERR_RATE: "Slow down — try again in a bit.",
    ERR_AUTH: "Sign in to comment.",
  },
  BLOG_ENGAGEMENT: {
    LIKE: "Like",
    LIKED: "Liked",
    LIKING: "Liking…",
    LIKE_ONE: "like",
    LIKES: "likes",
    SHARE: "Share this post",
    COPY_LINK: "Copy link",
    COPIED: "Link copied.",
    COPY_ERROR: "Couldn't copy link.",
    LOAD_ERROR: "Couldn't load likes.",
    LIKE_ERROR: "Couldn't update like — try again.",
    RATE_ERROR: "Slow down — try again in a bit.",
  },
  DISCLAIMER_SHORT:
    "AdventurePilot is alpha software, provided as-is with no warranty. Not affiliated with comma.ai, sunnypilot, or any automaker.",
  DISCLAIMER_FULL:
    "AdventurePilot is an independent fork of sunnypilot, which is itself a fork of openpilot by comma.ai. It is alpha software: provided as-is, with no warranty, for research purposes, and is not a product. You are responsible for complying with local laws and for the safe operation of your vehicle. AdventurePilot is not affiliated with or endorsed by comma.ai, sunnypilot, or any automaker; vehicle names appear only as compatibility facts.",
} as const;