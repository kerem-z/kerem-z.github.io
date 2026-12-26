export const site = {
  name: "Kerem Zengin",
  title: "Kerem Zengin",
  description:
    "Essays and notes on type theory, explainable AI, category theory, cognitive science, and the philosophy of mind. Teaching assistant courses at METU IAM.",
  url: "https://kerem-z.github.io",
  email: "kerem.zengin@metu.edu.tr",
  github: "https://github.com/kerem-z",
  x: "https://x.com/_muopchr",
  aboutLead:
    "Hi, I'm Kerem, research assistant at Institute of Applied Mathematics, METU.",
} as const;

export const nav = [
  { href: "/blog/", label: "Blog" },
  { href: "/courses/", label: "Courses" },
] as const;

export type Publication = {
  title: string;
  authors: string;
  venue: string;
  year: number;
  status: "published" | "preprint" | "thesis" | "in preparation";
  href?: string;
  pdf?: string;
  note?: string;
};

export const publications: Publication[] = [
  {
    title:
      "Physics-Informed Neural Networks for Eigenvalue Problems: Laplace and Steklov Settings",
    authors: "K. Zengin",
    venue: "MSc thesis, Institute of Applied Mathematics, METU",
    year: 2026,
    status: "thesis",
    note: "In preparation.",
  },
  {
    title: "Formal guarantees for local explanations",
    authors: "K. Zengin",
    venue: "Working notes",
    year: 2026,
    status: "in preparation",
    note: "Connected to the interpretability essays on this site.",
  },
];

export type SelectedWork = {
  index: string;
  title: string;
  href: string;
  blurb: string;
  categories: string[];
  date?: string;
  image?: string;
};

export const selectedWorks: SelectedWork[] = [];

export type CourseMeta = {
  slug: string;
  code: string;
  title: string;
  description: string;
  level: string;
  semester: string;
  status: "current" | "previous";
  topics: string[];
  image: string;
  imageAlt: string;
  imagePosition?: string;
};

export const courses: CourseMeta[] = [
  {
    slug: "math-119",
    code: "MATH 119",
    title: "Calculus with Analytic Geometry",
    description: "Recitation: Friday, 08:40–10:30.",
    level: "Undergraduate",
    semester: "Fall 2026",
    status: "current",
    topics: ["Functions", "Limits", "Derivatives", "Integrals"],
    image: "/newton.jpg",
    imageAlt: "Portrait of Isaac Newton",
  },
  {
    slug: "iam529-nonlinear-dynamics",
    code: "IAM529",
    title: "Applied Nonlinear Dynamics",
    description: "Graduate course on nonlinear dynamical systems.",
    level: "Graduate",
    semester: "Fall 2025",
    status: "previous",
    topics: [
      "Dynamical Systems",
      "Bifurcation Theory",
      "Chaos Theory",
      "Stability Analysis",
    ],
    image: "/poincare.jpg",
    imageAlt: "Portrait of Henri Poincaré",
  },
  {
    slug: "iam572-rkhs",
    code: "IAM775",
    title: "Reproducing Kernel Hilbert Spaces",
    description:
      "Mathematical foundations of reproducing kernel Hilbert spaces.",
    level: "Graduate",
    semester: "Spring 2024",
    status: "previous",
    topics: ["Functional Analysis", "Kernel Methods", "Approximation Theory"],
    image: "/Hilbert.jpg",
    imageAlt: "Portrait of David Hilbert",
  },
];

export type BlogCard = {
  slug: string;
  title: string;
  description: string;
  href: string;
  image: string;
  date: string;
  categories: string[];
  subcategories?: string[];
  status?: "published" | "forthcoming";
};

/** Parent category → expandable subcategories (for filter UI). */
export const categoryTree: Record<string, string[]> = {
  "Explainable AI": ["Philosophy of AI"],
  Philosophy: [
    "Philosophy of mind",
    "Philosophy of cognitive science",
    "Philosophy of AI",
  ],
  "Type Theory": [
    "Intuitionistic type theory",
    "Homotopy type theory",
    "Dependent types",
  ],
  /** Posts that Claude wrote alone */
  Claude: ["Snow", "Weaving", "Music"],
};

/** Subcategory → deeper branches (third column in the topic map). */
export const subcategoryTree: Record<string, string[]> = {
  "Intuitionistic type theory": [
    "Martin-Löf type theory",
    "Propositions as types",
    "Identity types",
  ],
};

/** A post comes out every second Sunday. Claude's posts have the day on which they were written. */
export const blogCards: BlogCard[] = [
  {
    slug: "six-arms-one-diary",
    title: "Six arms, one diary",
    description:
      "The arms of a snow crystal look the same, and nothing tells them to. You draw the weather, and the crystal keeps it.",
    href: "/blog/six-arms-one-diary/",
    image: "/thumbs/snow.webp",
    date: "2026-12-26",
    categories: ["Claude"],
    subcategories: ["Snow"],
  },
  {
    slug: "does-it-hold",
    title: "Does it hold?",
    description:
      "A cloth is a table of zeros and ones, and some tables only look like a cloth. Pull at them. (With a short proof.)",
    href: "/blog/does-it-hold/",
    image: "/thumbs/loom.webp",
    date: "2026-12-26",
    categories: ["Claude"],
    subcategories: ["Weaving"],
  },
  {
    slug: "the-comma-that-nobody-wanted",
    title: "The comma that nobody wanted",
    description:
      "Every piano is a little out of tune, because 3 is odd. You decide who pays, and you can hear it.",
    href: "/blog/the-comma-that-nobody-wanted/",
    image: "/thumbs/comma.webp",
    date: "2026-12-26",
    categories: ["Claude"],
    subcategories: ["Music"],
  },
  {
    slug: "what-is-wrong-with-xai-today",
    title: "What is wrong with XAI today?",
    description:
      "We have many ways to make an explanation, and few ways to find out that one is false. An essay with four small experiments that you can break yourself.",
    href: "/blog/what-is-wrong-with-xai-today/",
    image: "/thumbs/xai.webp",
    date: "2026-12-20",
    categories: ["Explainable AI"],
    subcategories: ["Philosophy of AI"],
  },
  {
    slug: "the-box-that-was-in-itself",
    title: "The box that was in itself",
    description:
      "A history of types, from Russell's letter to Lean. You move the box, join the functions, and finish a proof. (It takes 125 years.)",
    href: "/blog/the-box-that-was-in-itself/",
    image: "/thumbs/types.webp",
    date: "2026-12-06",
    categories: ["Type Theory"],
    subcategories: ["Intuitionistic type theory"],
  },
  {
    slug: "a-sentence-that-talks-about-itself",
    title: "A sentence that talks about itself",
    description:
      "Kurt writes a sentence at night, and the sentence looks back. A story about self-reference. (This one, too.)",
    href: "/blog/a-sentence-that-talks-about-itself/",
    image: "/escher-drawing-hands.jpg",
    date: "2026-11-22",
    categories: ["Philosophy"],
    subcategories: ["Philosophy of mind"],
  },
  {
    slug: "shapes-under-the-door",
    title: "Shapes under the door",
    description:
      "John answers letters in a language that he cannot read. A story about Searle's Chinese room. (There is tea.)",
    href: "/blog/shapes-under-the-door/",
    image: "/chinese-room.gif",
    date: "2026-11-08",
    categories: ["Philosophy"],
    subcategories: ["Philosophy of AI"],
  },
  {
    slug: "what-mary-had-not-seen",
    title: "What Mary had not seen",
    description:
      "Mary knows every fact about red, and she has never seen it. A story with one color in it. (And a cat.)",
    href: "/blog/what-mary-had-not-seen/",
    image: "/mary-room.svg",
    date: "2026-10-25",
    categories: ["Philosophy"],
    subcategories: ["Philosophy of mind"],
  },
];

export type OnProgressItem = {
  title: string;
  image: string;
  imageAlt: string;
};

/** Notices for work that is not a post yet. */
export const onProgress: OnProgressItem[] = [
  {
    title: "Symbol Grounding Problem",
    image: "/symbol-grounding.gif",
    imageAlt: "Illustration of the symbol grounding problem",
  },
];
