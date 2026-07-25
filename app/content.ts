export const languages = ["en", "ru"] as const;
export type Language = (typeof languages)[number];

export const workAreaIds = [
  "archviz",
  "product-modelling",
  "modelling-rendering",
  "realtime-3d",
] as const;
export type WorkAreaId = (typeof workAreaIds)[number];

type WorkItemCopy = {
  title: string;
  summary: string;
  detail: string;
  help: string[];
  tools: string;
};

export type SiteCopy = {
  meta: { title: string; description: string; socialDescription: string };
  brand: { mark: string; name: string; homeLabel: string; decorativeName: string };
  language: {
    label: string;
    options: Record<Language, { short: string; label: string }>;
  };
  nav: { label: string; work: string; about: string; contact: string };
  availability: string;
  availabilityShort: string;
  hero: {
    sceneNote: string;
    eyebrow: string;
    titleLead: string;
    titleAccent: string;
    intro: string;
    workCta: string;
    aboutCta: string;
    scrollLabel: string;
  };
  work: {
    eyebrow: string;
    title: string;
    intro: string;
    view: string;
    viewAria: string;
    close: string;
    closeAria: string;
    visualAria: string;
    whatIMake: string;
    madeWith: string;
    contactCta: string;
    items: Record<WorkAreaId, WorkItemCopy>;
  };
  about: {
    eyebrow: string;
    title: string;
    lede: string;
    body: string[];
  };
  tools: {
    eyebrow: string;
    title: string;
    intro: string;
    experienceLabel: string;
    items: string[];
  };
  contact: {
    eyebrow: string;
    title: string;
    intro: string;
    emailCta: string;
    emailSubject: string;
    credit: string;
    backToTop: string;
    copyright: string;
  };
  scene: {
    label: string;
    roleDescription: string;
    help: string;
    reset: string;
    loading: string;
    setting: string;
  };
};

export const siteContent: Record<Language, SiteCopy> = {
  en: {
    meta: {
      title: "Angelina Pyankova — 3D Artist",
      description: "3D portfolio by Angelina Pyankova, featuring archviz, product design, modelling, rendering, and real-time 3D.",
      socialDescription: "Archviz, product design, modelling, rendering, and real-time 3D.",
    },
    brand: {
      mark: "AP",
      name: "Angelina Pyankova",
      homeLabel: "Angelina Pyankova, home",
      decorativeName: "Angelina",
    },
    language: {
      label: "Choose language",
      options: {
        en: { short: "EN", label: "Switch to English" },
        ru: { short: "RU", label: "Switch to Russian" },
      },
    },
    nav: { label: "Primary navigation", work: "Work", about: "About", contact: "Contact" },
    availability: "Open for freelance work",
    availabilityShort: "Available",
    hero: {
      sceneNote: "Drag the chair · Pull up to look above",
      eyebrow: "Angelina Pyankova · 3D artist",
      titleLead: "I turn ideas",
      titleAccent: "into 3D.",
      intro: "I make practical 3D models, renders, product visuals, and real-time scenes using Fusion 360, Cinema 4D, and Blender.",
      workCta: "See my work",
      aboutCta: "About me",
      scrollLabel: "Scroll to my work",
    },
    work: {
      eyebrow: "My work",
      title: "What I make.",
      intro: "Archviz, product modelling, rendering, and real-time 3D. Open a card to see what I can help with.",
      view: "View work",
      viewAria: "View {title} work",
      close: "Close",
      closeAria: "Close {title} work",
      visualAria: "{title} visual by Angelina Pyankova",
      whatIMake: "What I make",
      madeWith: "Made with",
      contactCta: "Ask me about this kind of work",
      items: {
        archviz: {
          title: "Archviz",
          summary: "Architectural visualisation for interiors, exteriors, materials, and lighting.",
          detail: "I build and render 3D spaces that make the design easy to understand and present.",
          help: ["3D scene building", "Materials and lighting", "Still renders"],
          tools: "Cinema 4D and Blender",
        },
        "product-modelling": {
          title: "Product modelling",
          summary: "Practical product models developed from a brief, rough sketch, or early idea.",
          detail: "I turn ideas into clean 3D forms and refine the details as the design develops.",
          help: ["Product concepts", "Hard-surface modelling", "Precise 3D forms"],
          tools: "Fusion 360, Cinema 4D, and Blender",
        },
        "modelling-rendering": {
          title: "Modelling + rendering",
          summary: "3D models and finished renders for products, concepts, and experiments.",
          detail: "I work through the model, materials, lighting, and final image so the idea reads clearly.",
          help: ["3D modelling", "Materials and lighting", "Finished still images"],
          tools: "Cinema 4D and Blender",
        },
        "realtime-3d": {
          title: "Real-time 3D",
          summary: "Interactive 3D work and visual experiments made for real-time viewing.",
          detail: "I create lightweight 3D scenes and assets that can be explored instead of only viewed as a still image.",
          help: ["Optimised 3D assets", "Interactive scenes", "Real-time experiments"],
          tools: "Blender, Cinema 4D, and RT3D workflows",
        },
      },
    },
    about: {
      eyebrow: "About me",
      title: "Hi, I’m Angelina.",
      lede: "I’m a 3D artist with professional experience in Fusion 360, Cinema 4D, and Blender.",
      body: [
        "I enjoy turning ideas into practical 3D models, whether it’s product design, modelling, rendering, or something more experimental.",
        "I’m currently open to freelance projects and happy to work from a clear brief, a rough sketch, or simply an idea that needs shaping.",
      ],
    },
    tools: {
      eyebrow: "My toolkit",
      title: "The right tool for the shape.",
      intro: "Fusion for precision. Cinema 4D and Blender for modelling, materials, lighting, and final images.",
      experienceLabel: "Software experience",
      items: ["Fusion 360", "Cinema 4D", "Blender", "RT3D"],
    },
    contact: {
      eyebrow: "Contact",
      title: "Have something in mind?",
      intro: "Send me a brief, a rough sketch, or just the idea. I’d be happy to hear about it.",
      emailCta: "Email me",
      emailSubject: "3D project inquiry for Angelina Pyankova",
      credit: "3D work by Angelina Pyankova",
      backToTop: "Back to top ↑",
      copyright: "© 2026 Angelina Pyankova",
    },
    scene: {
      label: "Interactive 3D desk chair",
      roleDescription: "interactive 3D model",
      help: "Drag or swipe to turn the desk chair 360 degrees horizontally. Drag upward for an overhead view; rotation stops at the horizon and never passes below the chair. Scroll the page to slide the whole rendered scene down behind its frame; rendering pauses once it is hidden. When focused, use the arrow keys to rotate and Home or R to reset the view.",
      reset: "Reset view",
      loading: "Loading interactive 3D desk chair",
      setting: "Setting the scene…",
    },
  },
  ru: {
    meta: {
      title: "Angelina Pyankova — 3D-художница",
      description: "3D-портфолио Ангелины Пьянковой: архитектурная визуализация, предметный дизайн, моделирование, рендеринг и 3D в реальном времени.",
      socialDescription: "Архвиз, предметный дизайн, моделирование, рендеринг и 3D в реальном времени.",
    },
    brand: {
      mark: "AP",
      name: "Angelina Pyankova",
      homeLabel: "Angelina Pyankova, на главную",
      decorativeName: "Ангелина",
    },
    language: {
      label: "Выбрать язык",
      options: {
        en: { short: "EN", label: "Переключиться на английский" },
        ru: { short: "RU", label: "Переключиться на русский" },
      },
    },
    nav: { label: "Основная навигация", work: "Работы", about: "Обо мне", contact: "Контакты" },
    availability: "Открыта для фриланс-проектов",
    availabilityShort: "Свободна",
    hero: {
      sceneNote: "Вращайте кресло · Потяните вверх, чтобы посмотреть сверху",
      eyebrow: "Angelina Pyankova · 3D-художница",
      titleLead: "Превращаю идеи",
      titleAccent: "в 3D.",
      intro: "Создаю практичные 3D-модели, рендеры, визуализации продуктов и сцены реального времени в Fusion 360, Cinema 4D и Blender.",
      workCta: "Смотреть мои работы",
      aboutCta: "Обо мне",
      scrollLabel: "К моим работам",
    },
    work: {
      eyebrow: "Мои работы",
      title: "Что я создаю.",
      intro: "Архвиз, моделирование продуктов, рендеринг и 3D в реальном времени. Откройте карточку, чтобы узнать подробности.",
      view: "Смотреть",
      viewAria: "Смотреть работы: {title}",
      close: "Закрыть",
      closeAria: "Закрыть раздел «{title}»",
      visualAria: "Визуализация «{title}» — Angelina Pyankova",
      whatIMake: "Что я создаю",
      madeWith: "Инструменты",
      contactCta: "Обсудить такую работу",
      items: {
        archviz: {
          title: "Архвиз",
          summary: "Архитектурная визуализация интерьеров и экстерьеров, материалов и освещения.",
          detail: "Создаю и рендерю 3D-пространства, чтобы дизайн было легко понять и представить.",
          help: ["Создание 3D-сцен", "Материалы и освещение", "Статичные рендеры"],
          tools: "Cinema 4D и Blender",
        },
        "product-modelling": {
          title: "Моделирование продукта",
          summary: "Практичные модели продуктов по брифу, черновому эскизу или начальной идее.",
          detail: "Превращаю идеи в чистые 3D-формы и дорабатываю детали по мере развития дизайна.",
          help: ["Концепты продуктов", "Hard-surface моделирование", "Точные 3D-формы"],
          tools: "Fusion 360, Cinema 4D и Blender",
        },
        "modelling-rendering": {
          title: "Моделирование + рендеринг",
          summary: "3D-модели и готовые рендеры для продуктов, концептов и экспериментов.",
          detail: "Прорабатываю модель, материалы, свет и финальное изображение, чтобы идея читалась ясно.",
          help: ["3D-моделирование", "Материалы и освещение", "Готовые изображения"],
          tools: "Cinema 4D и Blender",
        },
        "realtime-3d": {
          title: "3D в реальном времени",
          summary: "Интерактивные 3D-проекты и визуальные эксперименты для просмотра в реальном времени.",
          detail: "Создаю лёгкие 3D-сцены и ассеты, которые можно исследовать, а не только смотреть как статичное изображение.",
          help: ["Оптимизированные 3D-ассеты", "Интерактивные сцены", "Эксперименты в реальном времени"],
          tools: "Blender, Cinema 4D и RT3D-процессы",
        },
      },
    },
    about: {
      eyebrow: "Обо мне",
      title: "Привет, я Ангелина.",
      lede: "Я 3D-художница с профессиональным опытом работы в Fusion 360, Cinema 4D и Blender.",
      body: [
        "Мне нравится превращать идеи в практичные 3D-модели — от дизайна продуктов и моделирования до рендеринга и экспериментов.",
        "Сейчас я открыта для фриланс-проектов и с радостью работаю по чёткому брифу, черновому эскизу или просто с идеей, которой нужно придать форму.",
      ],
    },
    tools: {
      eyebrow: "Мои инструменты",
      title: "Подбираю инструмент под задачу.",
      intro: "Fusion — для точности. Cinema 4D и Blender — для моделирования, материалов, света и финальных изображений.",
      experienceLabel: "Опыт работы с программами",
      items: ["Fusion 360", "Cinema 4D", "Blender", "RT3D"],
    },
    contact: {
      eyebrow: "Контакты",
      title: "Есть идея?",
      intro: "Пришлите бриф, черновой эскиз или просто опишите идею. Буду рада её обсудить.",
      emailCta: "Написать мне",
      emailSubject: "3D-проект для Ангелины Пьянковой",
      credit: "3D-работы Ангелины Пьянковой",
      backToTop: "Наверх ↑",
      copyright: "© 2026 Angelina Pyankova",
    },
    scene: {
      label: "Интерактивное 3D-кресло",
      roleDescription: "интерактивная 3D-модель",
      help: "Тяните или вращайте кресло, чтобы повернуть его на 360 градусов по горизонтали. Потяните вверх, чтобы посмотреть сверху: камера остановится у горизонта и не опустится ниже кресла. При прокрутке страницы вся сцена уходит вниз за рамку, а после скрытия рендеринг приостанавливается. Когда модель в фокусе, используйте стрелки для вращения, а Home или R — для сброса вида.",
      reset: "Сбросить вид",
      loading: "Загружается интерактивное 3D-кресло",
      setting: "Готовлю сцену…",
    },
  },
};

export function formatCopy(template: string, values: Record<string, string>) {
  return Object.entries(values).reduce(
    (result, [key, value]) => result.replaceAll(`{${key}}`, value),
    template,
  );
}
