window.CONFIG = {
  brand: "Andjamix",
  name: "Jésus Farel Calvin Andjandji (Andjamix)",
  nameLines: ["Jésus Farel", "Calvin Andjandji"],
  alias: "Andjamix",
  greeting: "Hi, I'm",
  role: "Data Analyst & Data Engineer",
  status: "Accra, Ghana · Open to Data Opportunities",
  scrollHint: "Scroll to begin",

  media: {
    desktopVideo: "media/film.mp4",
    mobileVideo: "media/film_mobile.mp4",
    poster: "media/poster.jpg",
    resumePdf: "media/resume.pdf"
  },

  nav: [
    { label: "Home", target: "intro" },
    { label: "About", target: "about" },
    { label: "Work", target: "work" },
    { label: "Skills", target: "skills" },
    { label: "Resume", target: "resume" },
    { label: "Contact", target: "contact" }
  ],

  about: {
    eyebrow: "01 — About",
    title: "Turning raw data into clear decisions.",
    text: "Data Analyst and aspiring Data Engineer based in Accra, skilled in SQL Server, Python, and Excel. I build clean data pipelines, structured databases, and interactive KPI dashboards that help businesses track performance and grow.",
    stats: [
      { value: "10+", label: "Data & IT Projects" },
      { value: "4+", label: "Core Data Tools" },
      { value: "100%", label: "Hands-On Focus" }
    ]
  },

  work: {
    eyebrow: "02 — Work",
    title: "Selected Projects & Visuals",
    projects: [
      {
        title: "Sales & Revenue KPI Dashboard",
        tags: "Excel, SQL Server, Data Cleaning",
        description: "Automated monthly sales tracking and KPI overview",
        image: "media/project1.png"
      },
      {
        title: "Automated Business Reporting Pipeline",
        tags: "SQL, Python, ETL",
        description: "Automated reporting workflow for operational data",
        image: "media/project2.png"
      },
      {
        title: "Customer Churn & Retention Analysis",
        tags: "Python, Pandas, NumPy",
        description: "Customer retention and churn exploratory analysis",
        image: "media/project3.png"
      },
      {
        title: "Customer Retention Analytics Dashboard",
        tags: "Analytics & BI",
        description: "Cohort and retention tracking dashboard",
        image: "media/Customer retention analytics dashboard.png"
      },
      {
        title: "Data Engineering ETL Pipeline Architecture",
        tags: "Data Engineering & ETL",
        description: "End-to-end data ingestion and transformation flow",
        image: "media/Data engineering ETL pipeline architecture.png"
      },
      {
        title: "Database Schema SQL Server Workflow",
        tags: "SQL Server & Data Modeling",
        description: "Relational schema and query workflow",
        image: "media/Database schema SQL server workflow.png"
      },
      {
        title: "Power BI Sales Dashboard Dark Mode",
        tags: "Power BI & Visualization",
        description: "Dark-mode sales performance dashboard",
        image: "media/Power BI sales dashboard dark mode.png"
      },
      {
        title: "Python Data Analysis Visualization Chart",
        tags: "Python & Matplotlib",
        description: "Statistical charts and data exploration",
        image: "media/Python data analysis visualization chart.png"
      }
    ]
  },

  skills: {
    eyebrow: "03 — Skills",
    title: "Technical Stack",
    items: [
      "Python",
      "SQL",
      "SQL Server",
      "Pandas",
      "NumPy",
      "Matplotlib",
      "Microsoft Excel",
      "VLOOKUP & Pivot Tables",
      "Data Cleaning",
      "ETL Pipelines",
      "Data Modeling",
      "Git"
    ]
  },

  resume: {
    eyebrow: "04 — Resume",
    title: "Curriculum Vitae",
    subtitle: "Jésus Farel Calvin Andjandji (Andjamix) — Data Analyst & Data Engineer",
    experience: [
      {
        role: "Data & IT Systems Specialist",
        org: "ANDJAMIX (Accra, Ghana)",
        period: "2024 – Present",
        detail: "Building structured SQL Server databases, automated Python/Excel reporting workflows, and business KPI dashboards."
      }
    ],
    education: [
      {
        title: "Data Analysis Programme (Skill2Scale) & Professional IT / Database Diploma",
        period: "2025 – 2026"
      }
    ],
    downloadLabel: "Download Full Resume (PDF)"
  },

  contact: {
    eyebrow: "05 — Contact",
    title: "Let's Build With Data",
    subtitle: "Available for Data Analyst, BI, and Junior Data Engineering roles in Accra or remote.",
    email: "equipe@andjamix.com",
    links: [
      { label: "Email", value: "equipe@andjamix.com", href: "mailto:equipe@andjamix.com" },
      { label: "WhatsApp", value: "+233 264540315", href: "https://wa.me/233264540315" },
      { label: "Telegram", value: "@onclecalvin", href: "https://t.me/onclecalvin" },
      { label: "LinkedIn", value: "linkedin.com/in/icalvinstudio", href: "https://www.linkedin.com/in/icalvinstudio" },
      { label: "Website", value: "andjamix.com", href: "https://andjamix.com" }
    ],
    footerNote: "© 2026 Jésus Farel Calvin Andjandji (Andjamix)"
  },

  /*
   * Exact timeline segments mapped from 0.5s frame inspection of film_master.mp4 (31.25s total).
   * { t: [from, to], h: viewportHeights, id?: sectionId }
   * When from === to, the film HOLDS on that pose while the user scrolls through h viewport heights.
   */
  segments: [
    { t: [0.0, 0.0], h: 0.9, id: "intro" },
    { t: [0.0, 6.5], h: 1.5 },
    { t: [6.5, 6.5], h: 1.4, id: "about" },
    { t: [6.5, 14.5], h: 1.4 },
    { t: [14.5, 19.0], h: 0.9 },
    { t: [19.0, 19.0], h: 2.8, id: "work" },
    { t: [19.0, 24.5], h: 2.0, id: "skills" },
    { t: [24.5, 27.5], h: 1.1 },
    { t: [27.5, 27.5], h: 1.6, id: "resume" },
    { t: [27.5, 31.2], h: 0.9 },
    { t: [31.2, 31.2], h: 1.5, id: "contact" }
  ],

  /*
   * Film-time windows [fadeInStart, fullStart, fullEnd, fadeOutEnd]
   */
  windows: {
    intro:   [0.0, 0.0, 1.2, 2.4],
    about:   [4.6, 5.8, 7.6, 9.2],
    work:    [17.4, 18.6, 19.6, 20.6],
    skills:  [20.4, 21.3, 24.0, 25.0],
    resume:  [25.8, 26.8, 28.1, 29.0],
    contact: [29.2, 30.2, 31.25, 31.25]
  },

  /*
   * Desktop horizontal shift keyframes (vw) over film time
   */
  placementKeyframes: [
    { t: 0.0, x: 22 },
    { t: 3.5, x: 20 },
    { t: 6.5, x: 16 },
    { t: 14.5, x: 4 },
    { t: 19.0, x: -16 },
    { t: 21.5, x: 14 },
    { t: 24.5, x: 14 },
    { t: 27.5, x: -14 },
    { t: 30.0, x: 14 },
    { t: 31.25, x: 14 }
  ]
};
