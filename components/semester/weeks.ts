// The weeks of MATH 119, from content/courses/math-119.mdx: section, title, suggested problems.
export type Week = { dates: string; items: [string, string, string][]; notes: string[] };

export const WEEKS: Week[] = [
  {
    "dates": "Sept 28 – Oct 2",
    "items": [
      [
        "1.2",
        "Limits of Functions",
        "2, 3, 4, 5, 6, 11, 13, 18, 22, 24, 32, 36, 56, 58, 61, 62, 63, 64, 67, 68, 75"
      ],
      [
        "1.3",
        "Limits at Infinity and Infinite Limits",
        "3, 6, 9, 10, 14, 20, 25, 29, 33, 34, 50, 51"
      ]
    ],
    "notes": []
  },
  {
    "dates": "Oct 5 – Oct 9",
    "items": [
      [
        "1.4",
        "Continuity",
        "1, 2, 3, 4, 5, 6, 9, 13, 16, 18, 22, 30, 32"
      ],
      [
        "1.5",
        "The Formal Definition of Limit",
        "4, 6, 8, 10, 12"
      ],
      [
        "2.1",
        "Tangent Lines and Their Slopes",
        "3, 5, 9, 13, 15, 17, 19, 21, 23"
      ],
      [
        "2.2",
        "The Derivative",
        "1, 3, 11, 17, 23, 25, 27, 31, 35, 37, 41, 43, 45, 47, 49"
      ]
    ],
    "notes": [
      "Add-Drop and Advisor Approvals"
    ]
  },
  {
    "dates": "Oct 12 – Oct 16",
    "items": [
      [
        "2.3",
        "Differentiation Rules",
        "7, 9, 11, 13, 15, 17, 23, 25, 29, 33, 37, 39, 43, 49, 51"
      ],
      [
        "2.4",
        "The Chain Rule",
        "3, 5, 11, 13, 15, 19, 23, 25, 31, 37, 45"
      ],
      [
        "2.5",
        "Derivatives of Trigonometric Functions",
        "3, 5, 11, 17, 21, 27, 29, 35, 37, 41, 43, 45, 49, 53, 55, 57, 62"
      ],
      [
        "2.6",
        "Higher-Order Derivatives",
        "1, 7, 11, 13, 21, 25"
      ]
    ],
    "notes": []
  },
  {
    "dates": "Oct 19 – Oct 23",
    "items": [
      [
        "2.8",
        "The Mean-Value Theorem",
        "1, 3, 5, 7, 9, 11, 15, 33"
      ],
      [
        "2.9",
        "Implicit Differentiation",
        "3, 7, 9, 11, 13, 17, 21, 27"
      ]
    ],
    "notes": [
      "Midterm 1, Oct 24 (Saturday), 11:00"
    ]
  },
  {
    "dates": "Oct 26 – Oct 30",
    "items": [
      [
        "3.1",
        "Inverse Functions",
        "3, 9, 12, 17, 19, 23, 26, 29, 30, 34, 35, 36"
      ],
      [
        "3.2",
        "Exponential and Logarithmic Functions",
        "7, 17, 26, 31, 32"
      ],
      [
        "3.3",
        "The Natural Logarithm and Exponential",
        "5, 8, 13, 17, 33, 35, 41, 44, 48, 52, 57, 59, 63, 65"
      ],
      [
        "3.5",
        "The Inverse Trigonometric Functions",
        "7, 9, 11, 15, 24, 31, 35, 39, 47"
      ]
    ],
    "notes": [
      "Oct 29 (Thursday), National Holiday (Republic Day)"
    ]
  },
  {
    "dates": "Nov 2 – Nov 6",
    "items": [
      [
        "4.1",
        "Related Rates",
        "1, 2, 3, 4, 5, 6, 7, 13, 14, 20, 22, 26, 28, 35, 37"
      ],
      [
        "4.3",
        "Indeterminate Forms",
        "1, 2, 3, 5, 7, 8, 9, 10, 13, 15, 17, 19, 24, 25, 26, 28, 29"
      ]
    ],
    "notes": []
  },
  {
    "dates": "Nov 9 – Nov 13",
    "items": [
      [
        "4.4",
        "Extreme Values",
        "1, 3, 5, 7, 8, 11, 13, 17, 19, 21, 24, 25, 26, 27, 29, 31, 34, 35, 38, 39, 49"
      ],
      [
        "4.5",
        "Concavity and Inflections",
        "1, 3, 5, 7, 9, 11, 13, 14, 16, 17, 19, 25, 27, 29, 31, 33, 35, 36, 39"
      ],
      [
        "4.6",
        "Sketching the Graph of a Function",
        "1, 2, 3, 4, 5, 6, 15, 16, 17, 18, 24, 29, 31, 36, 38"
      ]
    ],
    "notes": [
      "Nov 10 (Tuesday), Commemoration of Atatürk"
    ]
  },
  {
    "dates": "Nov 16 – Nov 20",
    "items": [
      [
        "4.8",
        "Extreme-Value Problems",
        "1, 3, 7, 9, 11, 13, 17, 18, 21, 31, 32, 42"
      ],
      [
        "4.9",
        "Linear Approximations",
        "1, 3, 5, 7, 9, 11, 15, 17, 21"
      ],
      [
        "5.1",
        "Sums and Sigma Notation",
        "3, 5, 11, 13, 17, 21, 31, 33"
      ],
      [
        "5.2",
        "Areas as Limits of Sums",
        "3, 7, 13, 17, 19"
      ],
      [
        "5.3",
        "The Definite Integral",
        "2, 3, 5, 7, 11, 13, 15, 17"
      ]
    ],
    "notes": []
  },
  {
    "dates": "Nov 23 – Nov 27",
    "items": [
      [
        "5.4",
        "Properties of the Definite Integral",
        "1, 2, 7, 9, 11, 13, 15, 17, 19, 21, 25, 29, 31, 35, 36, 37, 39"
      ],
      [
        "2.10",
        "Antiderivatives and the Indefinite Integral",
        ""
      ],
      [
        "5.5",
        "The Fundamental Theorem of Calculus",
        "3, 7, 11, 13, 15, 17, 19, 23, 27, 29, 31, 33, 37, 39, 41, 43, 45, 46, 47, 49, 51, 52, 53, 54"
      ],
      [
        "5.6",
        "The Method of Substitution",
        "1, 3, 5, 7, 8, 9, 10, 11, 12, 13, 15, 17, 18, 19, 21, 23, 25, 27, 29, 31, 33, 35, 37, 39, 40, 41, 43, 44, 45, 47, 48, 49, 50, 51"
      ]
    ],
    "notes": [
      "Midterm 2, Nov 28 (Saturday), 11:00"
    ]
  },
  {
    "dates": "Nov 30 – Dec 4",
    "items": [
      [
        "5.7",
        "Areas of Plane Regions",
        "3, 5, 9, 11, 15, 17, 19, 21, 23, 29"
      ],
      [
        "6.1",
        "Integration by Parts",
        "5, 7, 10, 11, 13, 15, 17, 19, 21, 23, 25, 27, 28, 29, 33, 37"
      ]
    ],
    "notes": []
  },
  {
    "dates": "Dec 7 – Dec 11",
    "items": [
      [
        "6.2",
        "Integrals of Rational Functions",
        "3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31"
      ],
      [
        "6.3",
        "Inverse Substitutions",
        "3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31, 33, 35, 37, 39, 41, 43, 44, 45, 47, 49, 51"
      ]
    ],
    "notes": []
  },
  {
    "dates": "Dec 14 – Dec 18",
    "items": [
      [
        "6.5",
        "Improper Integrals",
        "1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 24, 25, 31, 33, 35, 37, 39, 41, 42"
      ]
    ],
    "notes": []
  },
  {
    "dates": "Dec 21 – Dec 25",
    "items": [
      [
        "7.1",
        "Volumes by Slicing—Solids of Revolution",
        "1, 3, 7, 11, 13, 15, 19"
      ],
      [
        "7.3",
        "Arc Length and Surface Area",
        "3, 5, 7, 9, 11, 13, 14, 21, 24, 25, 27, 28, 29"
      ]
    ],
    "notes": []
  },
  {
    "dates": "Dec 28 – Dec 31",
    "items": [
      [
        "8.5",
        "Polar Coordinates and Polar Curves",
        "3, 4, 5, 7, 9, 11, 13, 16, 18, 22, 26"
      ]
    ],
    "notes": [
      "Dec 31 (Thursday), Last day of undergraduate and graduate classes",
      "Jan 1 (Friday), New Year's Day (official holiday)"
    ]
  }
];
