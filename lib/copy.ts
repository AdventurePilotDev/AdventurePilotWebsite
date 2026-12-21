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
    installNote: "Angle devices: adventurepilotdev/stg-a — going away early 2027",
    meta: "BRANCH · STG",
  },
  BRANCH_REL: {
    heading: "The most stable line",
    body: "Updated less often — and misses out on a lot of the latest work.",
    install: "adventurepilotdev/rel",
    meta: "BRANCH · REL",
  },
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
  DISCLAIMER_SHORT:
    "AdventurePilot is alpha software, provided as-is with no warranty. Not affiliated with comma.ai, sunnypilot, or any automaker.",
  DISCLAIMER_FULL:
    "AdventurePilot is an independent fork of sunnypilot, which is itself a fork of openpilot by comma.ai. It is alpha software: provided as-is, with no warranty, for research purposes, and is not a product. You are responsible for complying with local laws and for the safe operation of your vehicle. AdventurePilot is not affiliated with or endorsed by comma.ai, sunnypilot, or any automaker; vehicle names appear only as compatibility facts.",
} as const;