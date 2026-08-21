// ---------------------------------------------------------------------------
// Edit everything in this file to personalize the site — no other file needs
// to change for basic customization (names, question copy, quiz choices).
// ---------------------------------------------------------------------------

export type QuizOption = {
  emoji: string;
  label: string;
  value: string;
};

export type QuizStep = {
  id: "dateType" | "cuisine" | "dessert";
  title: string;
  subtitle: string;
  options: QuizOption[];
};

export const siteConfig = {
  // Shown in the browser tab
  siteTitle: "Will You Go On A Date With Me?",

  // The person asking (you!)
  askerName: "Jose",

  // The person being asked — change this to their name
  targetName: "You",

  heroGreeting: "Hi there 💜",
  heroQuestion: "Will you go on a date with me?",
  heroSubtext: "Answer honestly. The 'No' button doesn't play fair.",

  // Playful captions the "No" button cycles through as it's chased around
  noButtonCaptions: [
    "No",
    "Are you sure?",
    "Really really sure?",
    "Think again 👀",
    "Last chance!",
    "Okay fine, one more try",
  ],

  yesButtonLabel: "Yes! 💜",

  quizSteps: [
    {
      id: "dateType",
      title: "What kind of date sounds fun?",
      subtitle: "Pick whatever you're in the mood for.",
      options: [
        { emoji: "🍝", label: "Dinner & wine", value: "dinner" },
        { emoji: "🎬", label: "Movie night", value: "movie" },
        { emoji: "☕", label: "Coffee & a walk", value: "coffee-walk" },
        { emoji: "🕹️", label: "Arcade games", value: "arcade" },
        { emoji: "🎲", label: "Surprise me", value: "surprise" },
      ],
    },
    {
      id: "cuisine",
      title: "Pick a cuisine you're craving",
      subtitle: "This helps with restaurant picking later.",
      options: [
        { emoji: "🍕", label: "Italian", value: "italian" },
        { emoji: "🍣", label: "Japanese", value: "japanese" },
        { emoji: "🍲", label: "Filipino", value: "filipino" },
        { emoji: "🌮", label: "Mexican", value: "mexican" },
        { emoji: "🍜", label: "Korean", value: "korean" },
      ],
    },
    {
      id: "dessert",
      title: "Dessert of choice?",
      subtitle: "Priorities matter.",
      options: [
        { emoji: "🍰", label: "Cake", value: "cake" },
        { emoji: "🍨", label: "Ice cream", value: "ice-cream" },
        { emoji: "🧋", label: "Milk tea", value: "milk-tea" },
        { emoji: "🥐", label: "Churros", value: "churros" },
        { emoji: "🚫", label: "Skip dessert", value: "skip" },
      ],
    },
  ] as QuizStep[],

  scheduleStepTitle: "When works best for you?",
  scheduleStepSubtitle: "Pick a date, a rough time, and add a note if you like.",

  reviewTitle: "Here's our date plan 💌",
  reviewSubtitle: "Double-check everything, then make it official.",
  confirmButtonLabel: "Confirm Our Date 💌",

  successTitle: "She/He said yes! 🎉",
  successSubtitle:
    "Thank you for saying yes — I already can't wait for this. See you soon 💜",

  addToCalendarLabel: "Add to Calendar",

  theme: {
    gradientFrom: "#6D28D9", // iris
    gradientVia: "#9333EA", // purple-600
    gradientTo: "#DB2777", // blush
  },
};
