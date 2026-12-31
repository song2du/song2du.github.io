// Everything on the home page that isn't a publication, project, or post lives here.

export type NewsItem = {
  date: string; // "YYYY-MM"
  text: string;
  href?: string;
  linkLabel?: string; // defaults to "Read more"
};

export const site = {
  name: "Yidu Song",
  url: "https://song2du.github.io",
  description:
    "Undergraduate in Computer Engineering and Psychology at Gachon University, exploring human–AI interaction.",
  // The line under your name on the home page. In the statement and bio,
  // *asterisks* mark emphasized words (shown in the accent color).
  statement: "A system with a *high score* is not always the *best one for people*.",
  headline: "Computer Engineering & Psychology · Gachon University",
  affiliation: "Research Assistant, HCI Lab",
  bio: [
    "I am an undergraduate student at Gachon University majoring in Computer Engineering and Psychology. I am currently a research assistant at the university's HCI Lab, where I focus on the development and study of *negotiation agents*.",
    "That is where my question began. I built a negotiation agent and expected one version to be the best, but it was the one people liked the least. Since then I have been asking why a system with a high score is not always the best one for people.",
    "I am always happy to talk about research and potential collaborations. Please feel free to reach out.",
  ],
  links: [
    { label: "Email", href: "mailto:song6341@gachon.ac.kr" },
    { label: "GitHub", href: "https://github.com/song2du" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/yidu-song-552374346" },
    // { label: "Google Scholar", href: "https://scholar.google.com/citations?user=..." },
  ],
  // Newest first.
  news: [
    {
      date: "2026-12",
      text: "Had a first-author paper on a multi-turn negotiation agent with state management and RAG accepted to the Journal of Korean Institute of Next Generation Computing.",
    },
    {
      date: "2026-12",
      text: "Selected for the 2027 Mitacs Globalink Research Internship to work with Prof. Aaron Tabor at the University of New Brunswick, Canada, on AR for mindfulness.",
      href: "https://hcilab.github.io/",
      linkLabel: "Lab website",
    },
    {
      date: "2026-08",
      text: "Won 2nd place (research track) at the Computer Engineering × AI Student Research Symposium, Gachon University.",
      href: "/blog/research-symposium-retrospective/",
    },
    {
      date: "2026-06",
      text: "Completed a ten-month term as president of A.ing, a student AI research group at Gachon University.",
      href: "/blog/club-president-retrospective/",
    },
    {
      date: "2025-12",
      text: "Named a top 10 finalist and received an Honorable Mention at the Kakao × KIISE AI Agent Competition (KSC 2025).",
      href: "/projects/secondhand-negotiation-agent/",
    },
    {
      date: "2025-05",
      text: "Joined the HCI Lab at Gachon University as an undergraduate research assistant, advised by Prof. Ahyoung Choi.",
      href: "https://sites.google.com/view/hcilab/home",
      linkLabel: "Lab website",
    },
  ] satisfies NewsItem[] as NewsItem[],
};
