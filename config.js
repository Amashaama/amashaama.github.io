/**
 * Portfolio Configuration for amashaama
 * ---------------------------------------------------------
 * Edit this single file to customize your entire portfolio.
 * Your GitHub profile & public repositories are also synced
 * automatically at runtime using `githubUsername`.
 */

window.PORTFOLIO_CONFIG = {
  // Your GitHub username (used for live API sync of avatar, bio, stats, and repos)
  githubUsername: "amashaama",

  // Personal info (used as defaults or overrides when GitHub fields are empty)
  name: "Shivoni Amasha",
  handle: "@amashaama",
  role: "Software Engineering Undergraduate",
  tagline:
    "Final-year BSc (Hons) Software Engineering student at JIAT. I build Android apps, backend services, and web applications using Java, PHP, TypeScript, and MySQL.",
  about: [
    "I'm a final-year BSc (Hons) Software Engineering undergraduate at the Java Institute for Advanced Technology (JIAT) based in Kandy, Sri Lanka, with accredited UK Level 4 and Level 5 diplomas in Software Engineering.",
    "My projects and coursework focus on Java (OOP), Android development, web programming, and relational databases (MySQL). Recent work includes FoodMart (an Android grocery app and web admin panel), SmartCity 360, and a chat backend service."
  ],
  location: "Kandy, Sri Lanka",

  // Contact & social links (leave empty "" to hide)
  email: "shivoniamasha19@gmail.com",
  socials: {
    github: "https://github.com/amashaama",
    linkedin: "",
    twitter: "",
    website: "https://amashaama.github.io"
  },
  resumeUrl: "",

  // Skills grouped by category (aligned with your GitHub stack & CV)
  skills: [
    {
      category: "Languages",
      items: ["Java (OOP)", "TypeScript", "PHP", "JavaScript", "HTML5", "CSS3", "SQL"]
    },
    {
      category: "Mobile & Frontend",
      items: ["Android (Java)", "Responsive Design", "Modern CSS", "UI/UX", "Web Programming"]
    },
    {
      category: "Backend & Data",
      items: ["MySQL & DBMS", "Java Backend", "PHP", "REST APIs", "Firebase"]
    },
    {
      category: "Tools & Practice",
      items: ["Git & GitHub", "Android Studio", "VS Code", "Software Documentation", "Project Management"]
    }
  ],

  // Custom display titles & descriptions for your GitHub repositories
  // (keeps your real GitHub URLs intact while displaying clean names & summaries)
  projectOverrides: {
    FoodMart_Android_App_WebAdminPanel: {
      title: "FoodMart Web Admin",
      description:
        "Web administration panel for managing products, customer orders, and inventory for the FoodMart Android application.",
      topics: ["java", "web-admin", "ecommerce"]
    },
    FoodMart: {
      title: "FoodMart Android App",
      description:
        "Android mobile commerce application for browsing groceries, managing shopping carts, and placing orders.",
      topics: ["java", "android", "mobile"]
    },
    SmartCity360: {
      title: "SmartCity 360",
      description:
        "Smart city management application built to streamline civic services, reporting, and urban workflows.",
      topics: ["java", "smart-city", "desktop-web"]
    },
    LetterV: {
      title: "LetterV",
      description:
        "Clean, responsive web interface focused on modern CSS styling, visual hierarchy, and layout craft.",
      topics: ["css", "html", "ui"]
    },
    Chatty_Backend: {
      title: "Chatty Backend",
      description:
        "Backend service powering real-time chat messaging, user accounts, and conversation persistence.",
      topics: ["backend", "api", "messaging"]
    },
    "Food-Delivery": {
      title: "Food Delivery Platform",
      description:
        "Full-featured food ordering and delivery application with menu browsing, cart management, and order tracking.",
      topics: ["web", "delivery", "fullstack"]
    }
  },

  // Fallback / Featured projects (shown if GitHub API is offline;
  // set `preferCustomProjects: true` to show only these instead of auto-synced repos)
  preferCustomProjects: false,
  maxGithubRepos: 9,
  featuredProjects: [
    {
      name: "FoodMart Web Admin",
      description:
        "Web administration panel for managing products, customer orders, and inventory for the FoodMart Android application.",
      language: "Java",
      topics: ["java", "web-admin", "ecommerce"],
      url: "https://github.com/amashaama/FoodMart_Android_App_WebAdminPanel",
      homepage: "",
      stars: 0,
      forks: 0
    },
    {
      name: "FoodMart Android App",
      description:
        "Android mobile commerce application for browsing groceries, managing shopping carts, and placing orders.",
      language: "Java",
      topics: ["java", "android", "mobile"],
      url: "https://github.com/amashaama/FoodMart",
      homepage: "",
      stars: 0,
      forks: 0
    },
    {
      name: "SmartCity 360",
      description:
        "Smart city management application built to streamline civic services, reporting, and urban workflows.",
      language: "Java",
      topics: ["java", "smart-city"],
      url: "https://github.com/amashaama/SmartCity360",
      homepage: "",
      stars: 0,
      forks: 0
    },
    {
      name: "Chatty Backend",
      description:
        "Backend service powering real-time chat messaging, user accounts, and conversation persistence.",
      language: "Java",
      topics: ["backend", "api", "messaging"],
      url: "https://github.com/amashaama/Chatty_Backend",
      homepage: "",
      stars: 0,
      forks: 0
    },
    {
      name: "Food Delivery Platform",
      description:
        "Full-featured food ordering and delivery application with menu browsing, cart management, and order tracking.",
      language: "PHP",
      topics: ["web", "delivery", "fullstack"],
      url: "https://github.com/amashaama/Food-Delivery",
      homepage: "",
      stars: 0,
      forks: 0
    },
    {
      name: "LetterV",
      description:
        "Clean, responsive web interface focused on modern CSS styling, visual hierarchy, and layout craft.",
      language: "CSS",
      topics: ["css", "html", "ui"],
      url: "https://github.com/amashaama/LetterV",
      homepage: "",
      stars: 0,
      forks: 0
    }
  ],

  // Education timeline
  experience: [
    {
      period: "Expected Graduation: 2027",
      role: "BSc (Hons) in Software Engineering",
      organization: "Java Institute for Advanced Technology (JIAT)",
      description:
        "Coursework in Object-Oriented Programming, Web Programming, Database Management Systems, Software Application Development, Software Project Management, and Business Process Management."
    },
    {
      period: "Completed",
      role: "Diploma in Information Technology (DiTEC)",
      organization: "ESOFT Metro Campus",
      description:
        "Built core foundations in IT systems, software tools, database concepts, and practical computing."
    },
    {
      period: "Completed",
      role: "Diploma in English (DIE)",
      organization: "ESOFT Metro Campus",
      description:
        "Developed strong professional communication, technical documentation, and presentation skills in English."
    }
  ],

  // Accredited Certifications & Diplomas
  certifications: [
    {
      title: "Level 5 Professional Higher Diploma in Software Engineering",
      issuer: "Skills & Education Group Awards (UK) · Distinction in 8 of 9 units",
      date: "2026",
      badge: "Accredited · UK Level 5"
    },
    {
      title: "Level 4 Professional Diploma in Software Engineering",
      issuer: "Skills & Education Group Awards (UK) · Distinction in 7 of 10 units",
      date: "2026",
      badge: "Accredited · UK Level 4"
    }
  ]
};

