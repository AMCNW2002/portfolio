/*
 * Portfolio content: edit this file to update the site.
 *
 * Add a project: copy one object in `projects` and change the values.
 *   type:      "Mobile" | "Web" | "Enterprise"
 *   video:     "" hides the "Watch demo" button
 *   code:      "" shows "Private repository" instead of "View code"
 *   image:     cover picture (leave "" to show a generated phone/browser mockup)
 *   imageAlt:  short description of the image for screen readers
 *   screens:   labels drawn inside the generated mockup
 * The first project is shown as the large featured card.
 *
 * Add a skill: add { name, pct, icon, sub, note } to a group in `skills`.
 *   icon is a file name in assets/icons/ without ".svg" (or "" for none).
 */
window.PORTFOLIO = {
  profile: {
    name: "AMC Sandaruwan",
    title: "Full Stack Software Engineer",
    location: "Matara, Sri Lanka",
    timezone: "Asia/Colombo",
    availability: "Available for opportunities",
    cv: "assets/AMC%20Sandaruwan%20CV%20(1).pdf",
    photo: "assets/my%20pic.jpeg",
    github: "AMCNW2002",
    roles: [
      "Full Stack Developer / Software Developer",
      "Flutter Mobile Engineer",
      "Laravel Backend Developer",
      "MERN Stack Developer",
      "Full Stack Web & Mobile Architect"
    ]
  },

  // Tech icons shown in the hero (like the reference's icon row)
  heroTech: [
    { name: "Flutter", icon: "flutter" },
    { name: "Laravel", icon: "laravel" },
    { name: "React", icon: "react" },
    { name: "Node.js", icon: "nodedotjs" },
    { name: "Firebase", icon: "firebase" }
  ],

  contact: [
    { label: "Email", value: "chamindusandaruwan818@gmail.com", href: "mailto:chamindusandaruwan818@gmail.com", copy: true },
    { label: "Phone", value: "+94 77 245 9526", href: "tel:+94772459526" },
    { label: "WhatsApp", value: "Chat on WhatsApp", href: "https://wa.me/94772459526?text=Hi%20AMC%20Sandaruwan,%20I%20saw%20your%20portfolio%20and%20would%20like%20to%20connect!" },
    { label: "LinkedIn", value: "amc-sandaruwan", href: "https://www.linkedin.com/in/amc-sandaruwan-b63943389" },
    { label: "GitHub", value: "@AMCNW2002", href: "https://github.com/AMCNW2002" },
    { label: "Location", value: "Sri Lanka (open to remote globally)", href: "" }
  ],

  // Web3Forms contact form (same key as the original site)
  form: {
    endpoint: "https://api.web3forms.com/submit",
    accessKey: "15cc6263-c413-4690-8b4b-9b963f7a1cdd"
  },

  // Page view counter (same counter as the original site)
  viewsCounter: "https://abacus.jasoncameron.dev/hit/amcnw2002/portfolio",

  skills: [
    {
      id: "mobile", num: "01", title: "Mobile engineering",
      blurb: "Cross-platform Flutter apps for Android and iOS with clean, adaptive interfaces.",
      items: [
        { name: "Flutter", pct: 90, icon: "flutter", sub: "Cross-platform iOS & Android", note: "Multi-screen apps, animations, state management" },
        { name: "Dart", pct: 85, icon: "dart", sub: "OOP, async streams & concurrency", note: "Clean architecture, null-safety, custom models" },
        { name: "Responsive mobile UI", pct: 85, icon: "", sub: "Adaptive layouts & pixel perfection", note: "Phone, tablet & foldable viewport adaptability" }
      ]
    },
    {
      id: "backend", num: "02", title: "Backend & data",
      blurb: "Laravel, PHP and Node.js / Express APIs, role-based auth and databases that hold up in production.",
      items: [
        { name: "Laravel", pct: 85, icon: "laravel", sub: "MVC architecture & RESTful APIs", note: "Eloquent ORM, middleware, auth & routing" },
        { name: "PHP (OOP)", pct: 80, icon: "php", sub: "Backend logic & web services", note: "Secure request handling, session management" },
        { name: "Node.js", pct: 78, icon: "nodedotjs", sub: "JavaScript runtime", note: "" },
        { name: "Express.js", pct: 78, icon: "express", sub: "Node.js web framework", note: "" },
        { name: "Firebase", pct: 82, icon: "firebase", sub: "Firestore, authentication & storage", note: "Realtime listeners, user security rules" },
        { name: "MySQL", pct: 82, icon: "mysql", sub: "Relational schema & optimization", note: "Complex joins, normalization, indexing" },
        { name: "MongoDB", pct: 75, icon: "mongodb", sub: "NoSQL document stores", note: "Flexible BSON schema, CRUD collections" },
        { name: "REST APIs", pct: 82, icon: "", sub: "Integration & payload serialization", note: "HTTP endpoints, JWT authorization, Postman" }
      ]
    },
    {
      id: "web", num: "03", title: "Web & dev tools",
      blurb: "React and semantic, accessible front-ends, plus a tidy Git workflow from first commit to release.",
      items: [
        { name: "HTML5", pct: 90, icon: "html5", sub: "Accessibility & SEO standards", note: "Clean semantic hierarchy, WCAG accessibility" },
        { name: "CSS3", pct: 88, icon: "css", sub: "Responsive design & keyframes", note: "Flexbox, CSS Grid, custom properties, animations" },
        { name: "Git & GitHub", pct: 84, icon: "git", sub: "Version control & collaboration", note: "Branching, merge workflows, repository hosting" },
        { name: "JavaScript (ES6+)", pct: 82, icon: "javascript", sub: "Modern DOM & async programming", note: "Vanilla JS, Fetch API, dynamic components" },
        { name: "React", pct: 80, icon: "react", sub: "Front-end UI library", note: "" }
      ]
    }
  ],

  softSkills: ["Problem solving", "Clean architecture", "Team collaboration", "Performance optimization", "System reliability"],

  // Names scrolling in the tech strip
  marquee: ["Flutter", "Dart", "Laravel", "PHP", "React", "Node.js", "Express.js", "MongoDB", "Firebase", "MySQL", "REST APIs", "JavaScript", "HTML5", "CSS3", "Bootstrap", "Git", "GitHub"],

  // Journey timeline (education + work); only facts from the original site
  journey: [
    {
      when: "2021", kind: "Education",
      title: "G.C.E. Advanced Level · St. Thomas' College, Matara",
      text: "Completed A/L in the Biology stream."
    },
    {
      when: "Undergraduate", kind: "Education",
      title: "HND in Information Technology · SLIATE",
      text: "Sri Lanka Institute of Advanced Technological Education. Comprehensive training in software engineering, database design, networking and OOP."
    },
    {
      when: "Projects", kind: "Mobile",
      title: "Flutter apps: SalesPro & AttendFlow",
      text: "Built and shipped a sales & distribution app with role-based access, and an attendance & productivity app with monthly summaries."
    },
    {
      when: "Projects", kind: "Web",
      title: "EcoTrack Garbage Management",
      text: "A web platform for municipal waste logistics: scheduling, dispatch, zone monitoring and analytics dashboards."
    },
    {
      when: "Production", kind: "Enterprise",
      title: "Factory Document & Safety Management System",
      text: "A web-based system for the Department of Labour to manage factory documentation, safety records, inspections and regulatory compliance."
    },
    {
      when: "Next", kind: "Goal",
      title: "Professional Full Stack Engineer",
      text: "Aiming to join an innovative technology team to build enterprise-grade software, solve high-stakes problems and keep raising the engineering bar."
    }
  ],

  projects: [
    {
      name: "SalesPro",
      tagline: "Sales & Distribution Management System",
      type: "Mobile",
      status: "Completed",
      description: "A mobile enterprise app that streamlines wholesale and retail distribution, with role-based access for admins, sales reps and customers, real-time order processing, invoices, payment collection and live KPI reporting.",
      tech: ["Flutter", "Firebase", "REST API", "Role-based auth"],
      code: "https://github.com/AMCNW2002/salepro",
      video: "https://youtube.com/shorts/FKArF3VEJRQ?si=Eu25f70VJqh5y1pG",
      screens: ["Orders", "Invoices", "Payments", "KPI reports"],
      image: "assets/salepro.jpeg",
      imageAlt: "SalesPro app on a phone, showing the sales dashboard and quick-access menu"
    },
    {
      name: "EcoTrack Garbage Management",
      tagline: "Smart waste collection & tracking platform",
      type: "Web",
      status: "Completed",
      description: "A web platform for municipal waste logistics: collection scheduling, vehicle dispatch, zone monitoring, citizen requests and analytics dashboards.",
      tech: ["Laravel", "MySQL", "Bootstrap", "Analytics"],
      code: "https://github.com/AMCNW2002/EcoTrack",
      video: "https://youtu.be/Q2GaP8cKTSc?si=nZWryQSHnDuj630z",
      screens: ["Schedule", "Dispatch", "Zones", "Requests"],
      image: "assets/garb.jpg",
      imageAlt: "Waste collection platform admin dashboard with pickup requests and their status"
    },
    {
      name: "AttendFlow (AttendPro)",
      tagline: "Smart attendance & productivity app",
      type: "Mobile",
      status: "Completed",
      description: "A lightweight mobile app for logging attendance, check-in/out times and working hours, giving managers instant stats and monthly summaries.",
      tech: ["Flutter", "Dart", "Time tracking", "Metrics UI"],
      code: "https://github.com/AMCNW2002/attendpro2",
      video: "https://youtube.com/shorts/uWZHXuTnygs?si=RR7VJw9w0FKIWWxu",
      screens: ["Check in", "Hours", "Monthly", "Team"],
      image: "assets/attendpro.jpeg",
      imageAlt: "AttendPro app on a phone, showing the attendance overview screen"
    },
    {
      name: "Factory Document & Safety Management System",
      tagline: "Workplace health, safety & audit platform",
      type: "Enterprise",
      status: "Production",
      description: "A web-based system built for the Department of Labour to manage factory documentation, safety records, inspections and regulatory compliance.",
      tech: ["PHP", "MySQL", "Compliance audits", "Responsive UI"],
      code: "",
      video: "",
      screens: ["Factories", "Inspections", "Documents", "Compliance"],
      image: "assets/factory.jpg",
      imageAlt: "Factory registration and safety services web system shown on desktop screens"
    }
  ]
};
