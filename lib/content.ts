export interface OpeningChapter {
  number: string;
  tag: string;
  label: string;
  title: string;
  text: string;
}

export interface HeroStat {
  value: string;
  label: string;
}

export interface LabelProduct {
  id: string;
  name: string;
  description: string;
  keySpecification: string;
  specs: readonly string[];
  imageId?: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  summary: string;
  logoImageId?: string;
}

export interface BrandItem {
  id: string;
  name: string;
  logoPath: string;
}

export const SITE_CONTENT = {
  company: {
    name: "Hsons Label & Printing Industries",
    shortName: "Hsons",
    tagline: "Label & Printing Industries. Since 1985.",
    established: 1985,
    city: "Faisalabad",
    focus: "Woven labels and woven tapes",
  },

  opening: {
    splash: {
      years: "1985 / 2026",
      signature: "HSONS · EST. 1985",
      identity: "Since 1985, in Faisalabad, we have woven one thing: identity.",
      skip: "Skip",
    },
    hero: {
      headline: "Add value to your brand",
      supportingLine:
        "Since 1985, Hsons Label & Printing Industries is one of the most recognized companies by leading brands in the art of woven labels and woven tapes.",
      primaryCta: { label: "Our products", href: "#products" },
      secondaryCta: { label: "Contact us", href: "#contact" },
    },
    story: {
      eyebrow: "Our story · 1985 / 2026",
      heading: "Every label carries a story. This is ours.",
      subline:
        "Four chapters, one thread — from a single loom in Faisalabad to labels inside leading brands.",
    },
    scrollHint: "Scroll",
    chapters: [
      { number: "01", tag: "The beginning", label: "1985", title: "The first thread", text: "Hsons begins weaving labels in Faisalabad with one promise that still holds today: quality." },
      { number: "02", tag: "Made in Switzerland", label: "Loom", title: "Swiss precision", text: "Muller jacquard looms from Switzerland arrive, bringing finer detail, sharper colours and faster lead times." },
      { number: "03", tag: "Our customers", label: "Trust", title: "Brands come calling", text: "Towels, denim, uniforms and fashion houses choose Hsons to carry their name inside every collar." },
      { number: "04", tag: "Today", label: "2026", title: "Still weaving identity", text: "OEKO-TEX® certified, with a factory in Faisalabad and an office in Karachi — still weaving for leading brands." },
    ] satisfies readonly OpeningChapter[],
    navigation: [
      { label: "Story", href: "#story" },
      { label: "Products", href: "#products" },
      { label: "About us", href: "#about" },
      { label: "Machinery", href: "#machinery" },
      { label: "Quality", href: "#quality" },
      { label: "Contact", href: "#contact" },
    ] as const,
  },

  navbar: {
    wordmark: "HSONS",
    descriptor: "Label & Printing Industries",
    sampleCta: "Request a sample",
    soundOn: "Sound on",
    soundOff: "Sound off",
  },

  machineryStrip: {
    heading: "The machines behind every label",
    missingPhotoLabel: "Factory photo pending",
    items: [
      {
        id: "muller-mugrip-mbj-8",
        caption: "Müller MUGRIP MBJ-8 jacquard loom",
        shortCaption: "Swiss jacquard loom",
        imageId: "muller-mbj8",
      },
      {
        id: "warping-machine",
        caption: "Warping machine",
        shortCaption: "Precision yarn warp preparation",
        imageId: "warping-machine",
      },
      {
        id: "cut-and-fold-machine",
        caption: "Cut & fold machine",
        shortCaption: "Automated cutting and folding",
        imageId: "cut-fold-machine",
      },
      {
        id: "laser-cut-machine",
        caption: "Laser cut machine",
        shortCaption: "Precision shape and patch cutting",
        imageId: "laser-cut-machine",
      },
      {
        id: "roll-form-machine",
        caption: "Roll form machine",
        shortCaption: "Continuous roll finishing",
      },
    ] as const,
  },

  machineryInteractive: {
    heading: "Swiss-made precision",
    desktopInstruction: "Move your cursor over the machine.",
    touchInstruction: "Touch and drag over the machine.",
    canvasLabelPrefix: "Interactive particle view of",
    keyboardInstruction: "Use the arrow keys to move between machines.",
    loadingLabel: "Loading",
    photoComingSoon: "photo coming soon",
    alsoPrefix: "Also:",
    alsoMachine: "Integrated air compressors.",
    machines: [
      { id: "muller-mbj8", name: "Müller MUGRIP MBJ-8", caption: "Swiss jacquard loom, made in Switzerland", imageId: "muller-mbj8" },
      { id: "warping-machine", name: "Warping machine", caption: "Precision yarn warp preparation", imageId: "warping-machine" },
      { id: "cut-fold-machine", name: "Cut & fold machine", caption: "Automated cutting and folding", imageId: "cut-fold-machine" },
      { id: "laser-cut-machine", name: "Laser cut machine", caption: "Precision shape and patch cutting", imageId: "laser-cut-machine" },
      { id: "roll-form-machine", name: "Roll form machine", caption: "Continuous roll production", imageId: undefined },
    ] as const,
  },

  hero2: {
    headline: "Labels that carry your name.",
    supportingLine:
      "Woven on Swiss looms in Faisalabad. Damask, satin, printed labels and badges for leading brands since 1985.",
    primaryCta: { label: "Request a sample", href: "#contact" },
    secondaryCta: { label: "See the labels", href: "#products" },
  },

  stats: [
    { value: "1985", label: "established" },
    { value: "12", label: "colours per woven label" },
    { value: "3 days", label: "rush delivery" },
    { value: "10 days", label: "standard delivery" },
  ] satisfies readonly HeroStat[],

  intro: {
    heading: "Weaving labels since 1985.",
    paragraphs: [
      "Hsons Label & Printing Industries is one of the most recognised names in woven labels and woven tapes. Our design team, production and finishing equipment are always being upgraded, so every label feels as good as your brand.",
      "Our sales team helps from the first idea to the final label, using the latest Swiss label weaving and design software.",
    ] as const,
  },

  immersiveScroll: {
    ariaLabel: "Craft",
    captions: [
      "Imported 100% polyester yarn.",
      "Woven on Swiss jacquard looms.",
      "Up to 12 thread colours per label.",
    ] as const,
  },

  labels: {
    heading: "Choose your label.",
    products: [
      {
        id: "damask-woven",
        name: "Damask woven labels",
        description:
          "Woven on a jacquard loom from polyester yarn. A reversible weave whose back mirrors the front, giving strong, vibrant patterns.",
        keySpecification:
          "Up to 12 thread colours; gold or silver metallic thread available.",
        specs: [],
      },
      {
        id: "woven-satin",
        name: "Woven satin labels",
        description:
          "A classic, timeless look. Thicker satin with a light sheen in black or white; the design is slightly raised for an embroidered look.",
        keySpecification: "Black or white satin base; raised design.",
        specs: [],
      },
      {
        id: "hd-print",
        name: "HD print labels",
        description:
          "Full-colour dye-sublimation printing on soft woven material, ultrasonically cut for soft sealed edges.",
        keySpecification: "Full colour; edges that will not itch or fray.",
        specs: [],
      },
      {
        id: "woven-badges",
        name: "Woven badges & patches",
        description:
          "Fine-detail patches, laser cut or with a merrowed border.",
        keySpecification:
          "Up to 8 thread colours; sew-on, iron-on, peel & stick, or hook & loop backing.",
        specs: [],
      },
    ] satisfies readonly LabelProduct[],
    details: {
      heading: "details",
      colours: { label: "Colours", value: "Up to 12 per woven label" },
      metallicThread: { label: "Metallic thread", value: "Gold or silver" },
      foldsLabel: "Folds",
      yarnLabel: "Yarn",
      yarn: "Best imported 100% polyester yarns, precise Pantone matching, AZO-free and colour-fastness standards",
      leadTimes: { rush: "Rush: 3 business days", standard: "Standard: 10 business days" },
    },
    folds: [
      "Straight cut",
      "Centre fold",
      "End fold",
      "Mitre / hanger fold",
      "On a roll",
    ] as const,
    yarn: {
      material: "Imported 100% polyester",
      colourMatching: "Precise Pantone matching",
      standards: ["AZO-free", "Colourfastness standards"],
    },
  },

  quality: {
    heading: "Quality control, our most important key.",
    copy: "Careful inspection on each process and accurate packing guarantee excellent quality. Product availability, competitive prices, targeted shipping and superior customer service make us your trusted quality partner.",
    sampleDepartmentNote:
      "A dedicated Sample Department with technical staff develops new designs with quality, and a technical sample is made before production.",
    processSteps: ["Design", "Sampling", "Yarn & dyeing", "Weaving", "Cut & fold", "Quality & dispatch"] as const,
    visualCaption: "Quality & dispatch",
  },

  certificationsHeading: "Safe enough for baby clothes.",

  certifications: [
    {
      id: "oeko-tex-standard-100",
      name: "OEKO-TEX® Standard 100",
      summary: "Our yarn is independently tested and certified free of harmful substances.",
      logoImageId: "cert-oeko-tex-standard-100",
    },
    {
      id: "oeko-tex-made-in-green",
      name: "OEKO-TEX® Made in Green",
      summary: "",
      logoImageId: "cert-oeko-tex-made-in-green",
    },
    {
      id: "global-recycled-standard",
      name: "Global Recycled Standard",
      summary: "",
      logoImageId: "cert-grs",
    },
    {
      id: "iso-9001",
      name: "ISO 9001 (Bureau Veritas)",
      summary: "Certified by Bureau Veritas.",
      logoImageId: "cert-iso-9001-bureau-veritas",
    },
    {
      id: "oeko-tex-product-class-1",
      name: "OEKO-TEX® Product Class 1",
      summary: "Our woven labels are certified safe even for baby and toddler items.",
    },
  ] satisfies readonly CertificationItem[],

  industries: [
    "Towels",
    "Bed sheets",
    "Garments",
    "Denim",
    "Judo",
    "Karate & uniforms",
  ] as const,

  brands: [] as readonly BrandItem[],

  brandsSection: {
    heading: "Brands we have worked with",
    placeholder: "Brands slider is ready. Add client-approved brands to content.brands.",
    industriesHeading: "Industries we serve",
    previousLabel: "Previous brand",
    nextLabel: "Next brand",
    chooseSlideLabel: "Choose brand slide",
    slideLabelPrefix: "Show slide",
  },

  enquiry: {
    heading: "Send us your design.",
    intro: "Tell us what you want to label. We will advise on material, finish and quantity, and make a sample first.",
    preferToTalk: "Prefer to talk? Call Usman Hameed on",
    send: "Send enquiry",
    sending: "Sending…",
    success: "Thank you. We have received your enquiry and will get back to you soon.",
    retryError: "We could not send your enquiry. Please try again.",
    subjectPrefix: "New enquiry:",
    name: "Name",
    company: "Company / brand",
    email: "Email",
    phone: "Phone",
    labelType: "Label type",
    chooseLabel: "Choose a label type",
    quantity: "Quantity",
    pieces: "pieces",
    message: "Message / order details",
    artwork: "Optional artwork upload",
    artworkHelp: "Image or PDF, max 5 MB",
    removeFile: "Remove file",
    orderSummary: "Order summary",
    selectLabel: "Select label type",
    errors: {
      required: "This field is required.",
      email: "Enter a valid email address.",
      fileType: "Choose an image or PDF file.",
      fileSize: "The file must be 5 MB or smaller.",
      generic: "Please check the form and try again.",
      invalidSubmission: "Invalid form submission.",
      checkName: "Check the name field.",
      companyTooLong: "Company name is too long.",
      invalidPhone: "Check the phone field.",
      invalidLabel: "Choose a valid label type.",
      invalidQuantity: "Choose a quantity between 100 and 100,000 pieces.",
      messageTooLong: "Check the message field.",
      fileTooLarge: "The artwork file must be 5 MB or smaller.",
      invalidFileType: "Artwork must be an image or PDF.",
      tooManyRequests: "Too many enquiries. Please try again later.",
      notConfigured: "Enquiry email is not configured. Please try again later.",
      sendFailed: "The enquiry could not be sent. Please try again.",
    },
    labelTypes: ["Damask woven", "Satin woven", "HD print", "Woven badges"] as const,
  },

  footer: {
    companyLine: "One of the most recognised names in woven labels and woven tapes.",
    factoryLabel: "Factory:",
    karachiLabel: "Karachi office:",
    contactPersonLabel: "Contact person:",
    phoneLabel: "Phone:",
    emailLabel: "Email:",
    websiteLabel: "Website:",
    whatsapp: "WhatsApp",
    quickLinks: [
      { label: "Story", href: "#story" },
      { label: "Products", href: "#products" },
      { label: "About us", href: "#about" },
      { label: "Machinery", href: "#machinery" },
      { label: "Quality", href: "#quality" },
      { label: "Certifications", href: "#certifications" },
      { label: "Contact", href: "#contact" },
    ] as const,
  },

  accessibility: {
    skipToContent: "Skip to content",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    menuLabel: "Mobile navigation",
    mainNavigationLabel: "Main navigation",
    navigationLinksLabel: "Main navigation links",
    pageErrorHeading: "Something went wrong.",
    pageErrorBody: "Please try again.",
    retry: "Try again",
    notFoundHeading: "Page not found.",
    returnHome: "Return home",
  },

  contact: {
    contactPerson: "Usman Hameed",
    factoryAddress:
      "Plot# 4003, Ashrafabad, near Millat Chowk, Sheikhupura Road, Faisalabad.",
    karachiOffice: "C-175 Block A, North Nazimabad, Karachi.",
    phones: ["+92-300-7226681", "041-8787278", "041-8787378"] as const,
    emails: ["info@hsonslabel.com", "hsonslabel@gmail.com"] as const,
    website: "www.hsonslabel.com",
    copyright: "© 2026 Hsons Label & Printing Industries",
  },
} as const;
