import guide from "./guide.en";

const en = {
  guide,
  meta: {
    title: "ROLTEK — Software engineering by Fran Roldán",
    description:
      "ROLTEK is the software engineering brand of Fran Roldán: web applications, native mobile products and well-built digital systems.",
  },
  a11y: {
    skipToContent: "Skip to content",
    mainNav: "Main navigation",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    language: "Language",
    home: "ROLTEK, home",
    externalLink: "opens in a new tab",
  },
  nav: {
    home: "Home",
    projects: "Projects",
    about: "About",
    blog: "Blog",
    contact: "Contact",
  },
  common: {
    contactCta: "Get in touch",
    viewProject: "View case study",
    allProjects: "All projects",
    readMore: "Read article",
    backTo: "Back to",
    year: "Year",
    status: "Status",
    stack: "Stack",
    category: "Category",
    sourceCode: "Source code",
    openApp: "Open the guide",
    liveSite: "Live",
    copyEmail: "Copy email",
    copied: "Copied",
    minRead: "min read",
    published: "Published",
    updated: "Updated",
  },
  status: {
    "in-development": "In development",
    beta: "Beta",
    live: "Live",
    archived: "Archived",
  },
  categories: {
    all: "All",
    web: "Web",
    mobile: "Mobile",
    backend: "Backend",
    "open-source": "Open Source",
  },
  postCategories: {
    swiftui: "SwiftUI",
    kotlin: "Kotlin",
    react: "React",
    architecture: "Architecture",
    engineering: "Engineering",
  },
  hero: {
    eyebrow: "Software engineering · Digital products",
    titleLine1: "Building software.",
    titleLine2: "Crafting experiences.",
    subtitle:
      "I'm Fran Roldán, a software developer. I design and build digital experiences, web applications and mobile products with an engineering-first mindset.",
    primaryCta: "Explore projects",
    secondaryCta: "About me",
    diagramLabel:
      "Abstract diagram of a software system: a client connected through an API to services and data.",
  },
  featured: {
    index: "01",
    label: "Selected work",
    title: "Products built end to end.",
    intro:
      "From the first architectural decision to the last interaction detail. Each project is documented as a case study.",
    moreSoon: "More projects on the way",
    moreSoonText:
      "New products and open-source work will be published here as they ship.",
  },
  expertise: {
    index: "02",
    label: "Expertise",
    title: "Where I add the most value.",
    items: [
      {
        title: "Software Engineering",
        description:
          "Clean, typed and tested code. Decisions documented so the system can grow without fear.",
        tags: ["TypeScript", "Java", "Testing", "Code review"],
      },
      {
        title: "Web Applications",
        description:
          "Fast, accessible interfaces built with React and Next.js, designed around real user flows.",
        tags: ["React", "Next.js", "Tailwind CSS", "Accessibility"],
      },
      {
        title: "Native Mobile Development",
        description:
          "Native apps for Apple and Android platforms, respecting the conventions of each ecosystem.",
        tags: ["Swift", "SwiftUI", "Kotlin", "watchOS"],
      },
      {
        title: "Architecture & APIs",
        description:
          "Backends and APIs with clear boundaries, predictable contracts and room to scale.",
        tags: ["Spring Boot", "REST", "Data modeling", "Integration"],
      },
    ],
  },
  philosophy: {
    index: "03",
    label: "Philosophy",
    title: "Good software is more than code.",
    lead: "Code is the material. What matters is what it makes possible, and how long it keeps working well.",
    principles: [
      {
        title: "Architecture",
        text: "Structure decides how easy the next change will be. I design boundaries before writing features.",
      },
      {
        title: "Performance",
        text: "Speed is a feature. Measured, budgeted and protected from the first commit.",
      },
      {
        title: "User experience",
        text: "Every technical decision ends in a person using the product. That is the real test.",
      },
      {
        title: "Maintainability",
        text: "Software lives for years. Readable code and honest documentation are a form of respect.",
      },
    ],
  },
  now: {
    index: "04",
    label: "Currently building",
    title: "On the workbench.",
    viewCase: "Case study",
  },
  contactCta: {
    titleLine1: "Have something in mind?",
    titleLine2: "Let's build it.",
    text: "Tell me about your idea, product or technical challenge. I usually reply within a few days.",
    emailCta: "Write an email",
  },
  footer: {
    tagline:
      "Software engineering and digital products by Fran Roldán.",
    navigation: "Navigation",
    elsewhere: "Elsewhere",
    rights: "All rights reserved.",
    privacy: "Privacy",
    legal: "Legal notice",
    rss: "RSS",
  },
  about: {
    metaTitle: "About Fran Roldán, full-stack developer",
    metaDescription:
      "Fran Roldán, full-stack software developer behind ROLTEK. React, TypeScript, Java, Spring Boot and native mobile development.",
    eyebrow: "About",
    title: "Engineer by trade. Builder by nature.",
    intro: [
      "I'm Fran Roldán, a software developer and the person behind ROLTEK.",
      "I work as a full-stack developer: I build interfaces with React and TypeScript, and backends and APIs with Java and Spring Boot. I enjoy owning the whole picture, from the data model to the last interaction detail.",
      "I am progressively specializing in native mobile development for iOS and Android, because I believe the best experiences come from respecting each platform.",
    ],
    roltekTitle: "Why ROLTEK",
    roltekText:
      "ROLTEK is my personal engineering brand and the umbrella for the products I build. It is a name that lets the work speak first, and a home for future apps like StepOrbit.",
    philosophyTitle: "How I work",
    philosophy: [
      {
        title: "Understand before building",
        text: "Problems first, solutions later. A clear model of the domain saves weeks of code.",
      },
      {
        title: "Typed, tested, reviewed",
        text: "Strict types and meaningful tests make change cheap and refactoring safe.",
      },
      {
        title: "Small steps, real feedback",
        text: "Ship incrementally, measure, and adjust. Real usage beats assumptions.",
      },
    ],
    stackTitle: "Stack",
    stack: [
      { group: "Frontend", items: ["React", "TypeScript", "Next.js", "Tailwind CSS"] },
      { group: "Backend", items: ["Java", "Spring Boot", "REST APIs"] },
      { group: "Mobile", items: ["Swift", "SwiftUI", "Kotlin"] },
    ],
    card: {
      name: "Name",
      role: "Role",
      brand: "Brand",
      roleValue: "Full-stack software developer",
    },
    linksTitle: "Find me",
  },
  projects: {
    metaTitle: "Software projects",
    metaDescription:
      "Projects and products designed and built by Fran Roldán under ROLTEK.",
    eyebrow: "Projects",
    title: "Work, documented.",
    intro:
      "Products and experiments built end to end. Each one comes with its context, its decisions and its trade-offs.",
    filterLabel: "Filter by category",
    empty: "There are no projects in this category yet.",
    count: "projects",
    countOne: "project",
  },
  project: {
    overview: "Overview",
    challenges: "Challenges",
    solutions: "Approach",
    outcomes: "Outcomes",
    gallery: "Gallery",
    inProgressNote:
      "This project is under active development. This case study will grow as it evolves.",
    next: "Next project",
    privacy: "Privacy",
    privacyLink: "App privacy policy",
    support: "Support",
    supportLink: "Help and contact",
  },
  blog: {
    metaTitle: "Blog",
    metaDescription:
      "Technical articles on SwiftUI, Kotlin, React, architecture and software engineering.",
    eyebrow: "Blog",
    title: "Notes from the workbench.",
    intro:
      "Technical writing on SwiftUI, Kotlin, React, architecture and the craft of software.",
    emptyTitle: "The first articles are being written.",
    emptyText:
      "Subscribe to the RSS feed to be notified when they are published.",
    toc: "On this page",
    draft: "Draft · only visible in development",
  },
  contact: {
    metaTitle: "Contact",
    metaDescription:
      "Write to Fran Roldán (ROLTEK) about web applications, native mobile apps or a software engineering challenge.",
    eyebrow: "Contact",
    title: "Let's talk.",
    intro:
      "Whether you have a product idea, a technical challenge or just want to say hello, email is the best way to reach me.",
    emailLabel: "Email",
    githubLabel: "GitHub",
    githubText: "Code, experiments and open-source work.",
  },
  privacy: {
    metaTitle: "Privacy policy",
    metaDescription: "How roltek.es handles your personal data and which cookies it uses.",
    eyebrow: "Legal",
    title: "Privacy policy",
    updated: "Last updated",
    sections: [
      {
        title: "Data controller",
        body: [
          "{name} (Spanish tax ID {taxId}), with address at {address}, is the controller of the personal data processed through {domain}, the website I publish under the name ROLTEK. You can reach me at {email}.",
        ],
      },
      {
        title: "Data I process",
        body: [
          "This site has no user accounts, no forms, no analytics and no advertising trackers.",
          "I only process the data you send me by email (your address, your name if you include it and the content of your message) and the technical data any web server logs when serving pages, such as your IP address, browser and the date of your visit.",
          "Writing to me is voluntary. If you don't give me an email address, I simply won't be able to reply.",
        ],
      },
      {
        title: "Purpose and legal basis",
        body: [
          "I use the data in your messages only to reply to you and keep up the conversation you start. The legal basis is my legitimate interest in answering the enquiries I receive and, if you write to propose a project, taking steps at your request before a possible agreement (Art. 6(1)(f) and 6(1)(b) GDPR).",
          "Server logs are processed on the basis of the legitimate interest in serving the site securely and preventing abuse (Art. 6(1)(f) GDPR).",
          "I don't make automated decisions or build profiles.",
        ],
      },
      {
        title: "How long I keep data",
        body: [
          "I keep emails for as long as needed to handle your enquiry and at most two years after our last contact, unless you ask me to delete them sooner or they must be kept to meet a legal obligation.",
          "Server logs are kept by the hosting provider for short periods, under its own policy.",
        ],
      },
      {
        title: "Recipients",
        body: [
          "I don't share your data with third parties unless the law requires it. To run, the site relies on providers acting as processors: Vercel Inc. (web hosting) and Cloudflare, Inc. (receiving and forwarding email for {domain}), plus the provider of the mailbox where I read that email.",
        ],
      },
      {
        title: "International transfers",
        body: [
          "Vercel and Cloudflare are US companies, so some data may be processed outside the European Economic Area. Both participate in the EU-U.S. Data Privacy Framework, which the European Commission recognises as ensuring an adequate level of protection.",
        ],
      },
      {
        title: "Cookies",
        body: [
          "{domain} uses no analytics, advertising or third-party cookies. That's why you won't see a cookie banner.",
          "There is a single first-party technical cookie, NEXT_LOCALE, stored when you change the language manually so your choice is remembered. It lasts one year, contains no personal data and is not used for tracking. Because it is needed for a feature you ask for, it doesn't require consent (Art. 22.2 of the Spanish LSSI). You can delete it at any time from your browser settings.",
          "The iOS guide stores your progress and reading settings in your browser's local storage (localStorage) so you can pick up where you left off. That information stays on your device, is never sent to {domain} and you can delete it from your browser settings.",
        ],
      },
      {
        title: "Your rights",
        body: [
          "You can exercise your rights of access, rectification, erasure, objection, restriction of processing and data portability by writing to {email}. I will reply within one month at the latest.",
          "If you believe I haven't handled your data properly, you can lodge a complaint with the Spanish Data Protection Agency (www.aepd.es).",
        ],
      },
      {
        title: "Changes to this policy",
        body: [
          "If this policy changes, I will update the date shown at the top of the page.",
        ],
      },
    ],
  },
  steporbitPrivacy: {
    metaTitle: "StepOrbit privacy policy",
    metaDescription:
      "How StepOrbit, ROLTEK's step counter for Apple Watch, handles your data: it reads your steps from Health and nothing leaves your watch.",
    eyebrow: "StepOrbit · Legal",
    title: "StepOrbit privacy policy",
    updated: "Last updated",
    sections: [
      {
        title: "Who is responsible",
        body: [
          "{name} (Spanish tax ID {taxId}), with address at {address}, develops and publishes StepOrbit under the ROLTEK brand. This policy explains how the StepOrbit app for Apple Watch, including its watch face complication, handles your data. If you have any questions, write to me at {email}.",
        ],
      },
      {
        title: "In short",
        body: [
          "StepOrbit doesn't collect your data or send it to any server. It has no user accounts, no servers of its own, no analytics, no advertising and no third-party SDKs. Everything the app does happens on your Apple Watch.",
        ],
      },
      {
        title: "Health data (HealthKit)",
        body: [
          "With your permission, StepOrbit reads today's step count from the Health app (HealthKit). It is the only health data the app accesses, and it only reads it: it never writes or changes data in Health.",
          "Your steps are used only to show your daily count, your progress towards your goal and the watch face complication. They are not used for advertising or marketing, they are not sold and they are not shared with anyone, including cloud services.",
        ],
      },
      {
        title: "Data the app stores on your watch",
        body: [
          "To work, StepOrbit stores the following in your Apple Watch's local storage, shared only between the app and its complication: the daily goal you set, your latest step count and the time it was read. The latter lets the complication show a value even when Health is briefly unavailable, for example while the watch is locked.",
          "The app doesn't send this data anywhere. It is deleted when you uninstall the app.",
        ],
      },
      {
        title: "What data I can access",
        body: [
          "None. Because everything happens on your watch, I can't see your steps, your goal or any other data the app uses.",
        ],
      },
      {
        title: "Apple diagnostics",
        body: [
          "If you have agreed to share analytics with app developers on your iPhone, Apple may provide me with crash reports and aggregated, anonymous usage statistics through App Store Connect. Apple collects and manages them under its own privacy policy, and I only use them to fix bugs and improve the app.",
          "You can turn this off on your iPhone in Settings > Privacy & Security > Analytics & Improvements.",
        ],
      },
      {
        title: "How to control your data",
        body: [
          "Giving access to Health is optional. You can grant or revoke it at any time on your iPhone in Settings > Privacy & Security > Health > StepOrbit. Without it, the app can't show your steps.",
          "To delete all StepOrbit data, uninstall the app from your Apple Watch.",
        ],
      },
      {
        title: "Your rights",
        body: [
          "Because I don't process your data on any server, I don't hold any information about you that could be accessed, corrected or deleted: it is all under your control on your watch. If you email me at {email}, that message is handled under the general privacy policy of {domain}.",
          "If you believe your data has not been handled properly, you can lodge a complaint with the Spanish Data Protection Agency (www.aepd.es).",
        ],
      },
      {
        title: "Changes to this policy",
        body: [
          "If StepOrbit starts processing other data, I will update this policy before releasing that version and change the date shown at the top of the page.",
        ],
      },
    ],
  },
  mindcrownPrivacy: {
    metaTitle: "Mindcrown privacy policy",
    metaDescription:
      "How Mindcrown, ROLTEK's logic puzzle app, handles your data: no accounts, no servers of its own and no ads.",
    eyebrow: "Mindcrown · Legal",
    title: "Mindcrown privacy policy",
    updated: "Last updated",
    sections: [
      {
        title: "Controller",
        body: [
          "{name} (tax ID {taxId}), based at {address}, develops and publishes Mindcrown under the ROLTEK brand. This policy explains how the Mindcrown iPhone app handles your data. For any questions, write to me at {email}.",
        ],
      },
      {
        title: "In short",
        body: [
          "Mindcrown has no user accounts, servers of its own, analytics, ads or third-party SDKs. Your games are stored on your iPhone. Leaderboards, achievements and games with friends work through Game Center, Apple's service.",
        ],
      },
      {
        title: "Data the app stores on your iPhone",
        body: [
          "To show your progress, Mindcrown stores in your iPhone's local storage the history of your games (game, level, time, hints used and date), your records, the date of your last free duel and, during a Bulls and Cows duel, the secret number you chose.",
          "This data never leaves your iPhone and is deleted when you uninstall the app.",
        ],
      },
      {
        title: "Game Center",
        body: [
          "If you sign in to Game Center, the app sends your scores and achievements to Apple to show them on the leaderboards, together with your Game Center nickname. Game Center is run by Apple under its own privacy policy, and you can stop using it in Settings > Game Center.",
          "In games with friends, Game Center transmits the game data between the players' devices: in Tempo, the time of each round; in Bulls and Cows, the numbers you guess and the answers. Your secret number in Bulls and Cows is not sent until the duel ends; until then only an encrypted fingerprint is shared, which lets both players check at the end that nobody changed it.",
        ],
      },
      {
        title: "In-app purchases",
        body: [
          "The unlimited duels purchase is handled by Apple through the App Store. I never receive your payment details; the app only checks with Apple whether the purchase is active on your account.",
        ],
      },
      {
        title: "What data I can access",
        body: [
          "None on an individual level. I can't see your games, your secret numbers or your Game Center data. App Store Connect only shows me aggregated sales and download figures.",
        ],
      },
      {
        title: "Apple diagnostics",
        body: [
          "If you have agreed to share analytics with developers, Apple may provide me with crash reports and aggregated, anonymous usage statistics through App Store Connect. Apple collects and manages them under its own privacy policy, and I only use them to fix bugs and improve the app.",
          "You can turn this off in Settings > Privacy & Security > Analytics & Improvements.",
        ],
      },
      {
        title: "Children",
        body: [
          "Mindcrown is suitable for all ages and does not collect personal data. Social features rely on Game Center, which includes parental controls in Settings > Screen Time > Content & Privacy Restrictions.",
        ],
      },
      {
        title: "Your rights",
        body: [
          "Since I don't process your data on any server, I don't keep any information about you that you could access, correct or delete: what the app stores is on your iPhone and what Game Center stores is in your Apple account. If you email me at {email}, that email is handled under the general privacy policy of {domain}.",
          "If you believe your data has not been handled properly, you can file a complaint with the Spanish Data Protection Agency (www.aepd.es).",
        ],
      },
      {
        title: "Changes to this policy",
        body: [
          "If Mindcrown starts handling other data, I will update this policy before releasing that version and change the date shown at the top of the page.",
        ],
      },
    ],
  },
  mindcrownSupport: {
    metaTitle: "Mindcrown support",
    metaDescription:
      "Help and contact for Mindcrown, ROLTEK's logic puzzle app: duels with friends, purchases, Game Center and frequently asked questions.",
    eyebrow: "Mindcrown · Support",
    title: "Mindcrown help",
    updated: "Last updated",
    sections: [
      {
        title: "Contact",
        body: [
          "If something isn't working or you have a suggestion, write to me at {email} with your iPhone model, iOS version and, if possible, a screenshot. I usually reply within one or two business days.",
        ],
      },
      {
        title: "Games",
        body: [
          "Mindcrown includes Crowns, Binary, Sudoku and Path, with a daily challenge that's the same for everyone and an automatic mode that adapts the difficulty to your level. It also has two challenges: Tempo, where you stop a hidden stopwatch at exactly the right moment, and Bulls and Cows, where you guess a secret number. Each game explains its rules from the help button on its screen.",
        ],
      },
      {
        title: "Duels with friends",
        body: [
          "Duels use Game Center, so you and your friends need to be signed in under Settings > Game Center. Tempo is played live, with 2 to 4 players. Bulls and Cows is turn-based: each of you picks a secret number and you'll get a notification when it's your turn.",
          "Creating a duel is free once a day; with the unlimited duels purchase you can create as many as you like. Joining a duel you're invited to and asking for a rematch are always free.",
        ],
      },
      {
        title: "My secret number is missing",
        body: [
          "In Bulls and Cows, your secret number is stored only on the iPhone where you chose it, so your opponent can't see it. If you open the duel on another device or reinstall the app, it can't answer your opponent; in that case you can quit the duel and start a new one.",
        ],
      },
      {
        title: "Restoring your purchase",
        body: [
          "If you bought unlimited duels and they don't show up, or you've switched iPhones, open the purchase screen from “Play with friends” and tap “Restore purchases” with the same Apple Account. The purchase can be shared with Family Sharing.",
          "Refunds are handled by Apple at reportaproblem.apple.com.",
        ],
      },
      {
        title: "Leaderboards and achievements",
        body: [
          "Leaderboards and achievements require Game Center. If you play offline, the app keeps your progress and sends the achievements you've earned the next time it connects.",
        ],
      },
      {
        title: "Languages",
        body: [
          "The app is available in English and Spanish and uses your iPhone's language. You can change it just for Mindcrown in Settings > Apps > Mindcrown > Language.",
        ],
      },
      {
        title: "Privacy",
        body: [
          "Mindcrown has no accounts, ads or analytics of its own. You can read the details in the app's privacy policy, linked from its page on {domain}.",
        ],
      },
    ],
  },
  legal: {
    metaTitle: "Legal notice",
    metaDescription: "Owner, terms of use and intellectual property of roltek.es.",
    eyebrow: "Legal",
    title: "Legal notice",
    updated: "Last updated",
    owner: {
      name: "Owner",
      taxId: "Tax ID (NIF)",
      address: "Address",
      email: "Email",
    },
    sections: [
      {
        title: "Website owner",
        body: [
          "In compliance with Article 10 of Spanish Law 34/2002 on information society services and electronic commerce (LSSI-CE), {domain} is the personal website of {name}, whose identification details are shown above.",
          "ROLTEK is the name I publish my work under; it is not a company or a registered trademark. The site doesn't sell products or provide services online: its purpose is to present my projects and professional background.",
        ],
      },
      {
        title: "Terms of use",
        body: [
          "Access to the site is free and requires no registration. By browsing it you agree to use it lawfully, without harming how it works or trying to access parts that aren't public.",
        ],
      },
      {
        title: "Intellectual property",
        body: [
          "The text, designs, logos, images and original code of this site belong to {name} unless stated otherwise. You may link to and quote the content with attribution; for any other use, ask for permission first.",
          "Code published in open repositories is governed by the licence stated in each repository. Third-party names and trademarks belong to their respective owners.",
        ],
      },
      {
        title: "Liability",
        body: [
          "I try to keep the information accurate and up to date, but I can't guarantee it is error-free or that the site will always be available.",
          "Links to external sites are provided for convenience. I don't control their content and am not responsible for it.",
        ],
      },
      {
        title: "Data protection",
        body: [
          "How your personal data is handled and which cookies the site uses is explained in the privacy policy, linked in the footer.",
        ],
      },
      {
        title: "Governing law",
        body: [
          "This legal notice is governed by Spanish law. Any dispute will be submitted to the courts that have jurisdiction under the law; if you act as a consumer, those of your place of residence.",
        ],
      },
    ],
  },
  notFound: {
    code: "404",
    title: "This route doesn't exist.",
    text: "The page may have moved, or the address may be mistyped.",
    cta: "Back to home",
  },
  error: {
    title: "Something went wrong.",
    text: "An unexpected error occurred while loading this page.",
    retry: "Try again",
  },
};

export type Dictionary = typeof en;

export default en;
