import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewChild } from '@angular/core';
import { TavernSceneComponent } from './tavern-scene/tavern-scene.component';

interface ExperienceItem {
  company: string;
  role: string;
  location: string;
  period: string;
  summary: string;
  bullets: string[];
}

interface ProjectItem {
  title: string;
  theme: string;
  description: string;
  impact: string;
  technologies: string[];
  link?: string;
}

interface SkillGroup {
  title: string;
  skills: string[];
}

interface GuitarNote {
  label: string;
  file: string;
}

interface FormationPlayer {
  label: string;
  x: number;
  y: number;
}

interface TavernPanel {
  id: string;
  title: string;
  kicker: string;
  description: string;
  points: string[];
  ctaLabel: string;
  ctaHref: string;
  tags: string[];
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements AfterViewInit, OnDestroy {
  title = 'Mohamed Ben Othman — AI Agent Systems Engineer';
  activeSection = 'home';
  activeTavernPanel: TavernPanel | null = null;

  readonly navItems = [
    { id: 'home', label: 'Home' },
    { id: 'experience', label: 'Experience' },
    { id: 'projects', label: 'Projects' },
    { id: 'skills', label: 'Skills' },
    { id: 'beyond', label: 'Beyond Code' },
    { id: 'contact', label: 'Contact' }
  ];


  readonly tavernStops = [
    { id: 'tavern', label: 'The Tavern' },
    { id: 'projects', label: 'Signature Brews' },
    { id: 'experience', label: 'Quest Board' },
    { id: 'skills', label: 'Arcane Toolkit' },
    { id: 'leather', label: 'Leatherwork' },
    { id: 'guitar', label: 'Bard Corner' },
    { id: 'boardgames', label: 'Game Table' },
    { id: 'spurs', label: 'COYS Corner' },
    { id: 'contact', label: 'Message Door' }
  ];

  readonly tavernPanels: TavernPanel[] = [
    {
      id: 'tavern',
      title: 'The Autonomous Tankard',
      kicker: 'Medieval house rules',
      description: 'A medieval tavern seemed like the right place to gather the things I build and the things I enjoy. You are the client here: settle in, inspect the artifacts, and follow the glowing markers.',
      points: [
        'The tavern itself is a nod to my taste for medieval settings, fantasy atmosphere, and places where every object has a story.',
        'Every corner maps to a different part of the portfolio: work, craft, music, football, games, and ways to reach me.',
        'The scene is built programmatically with Three.js primitives rather than downloaded models.'
      ],
      ctaLabel: 'Open the full ledger',
      ctaHref: '#experience',
      tags: ['Medieval settings', 'Three.js', 'Interactive portfolio']
    },
    {
      id: 'projects',
      title: 'Signature Brews',
      kicker: 'Selected work',
      description: 'The bar serves the strongest artifacts: production-minded AI systems designed to investigate, decide, and execute.',
      points: [
        'AI Bug Triage & Resolution Pipeline: multi-agent triage, semantic root-cause analysis, branch creation, fix plans, ClickUp and Slack automation.',
        'Dalanda: an agent-driven HR platform combining RAG, document analysis, and real-time HRMS operations.',
        'Assist IT: a test-driven Angular, Laravel, PostgreSQL, and AWS platform matching requesters with IT consultants.'
      ],
      ctaLabel: 'Inspect the project cards',
      ctaHref: '#projects',
      tags: ['Agentic systems', 'RAG', 'Automation', 'Full-stack']
    },
    {
      id: 'experience',
      title: 'Quests & Campaigns',
      kicker: 'Experience board',
      description: 'Pinned to the quest board are the campaigns that shaped how I build software: founder-led product work, AI platforms, telephony agents, ERP systems, cloud infrastructure, and interfaces.',
      points: [
        'Arisaka: Founder / AI Systems Engineer, Apr 2025 — Present.',
        'AZcare: Backend & AI Developer, May 2025 — Nov 2026.',
        'UBIAI: Full Stack Web Developer, Nov 2023 — Apr 2025.',
        'Tsunami IT: Software Developer, Aug 2022 — Oct 2023.'
      ],
      ctaLabel: 'Read the full timeline',
      ctaHref: '#experience',
      tags: ['Founder', 'AI systems', 'Backend', 'Product']
    },
    {
      id: 'skills',
      title: 'Arcane Toolkit',
      kicker: 'Capability shelf',
      description: 'The glowing shelf holds the tools I reach for when turning uncertain ideas into production systems.',
      points: [
        'AI and agentic systems: RAG, orchestration, multi-agent systems, conversational AI, prompt engineering, and fine-tuning.',
        'Full-stack implementation with TypeScript, Python, JavaScript, Go, PHP, Angular, Next.js, Django, Laravel, and Express.js.',
        'Cloud, data, quality, integrations, automation, and design systems across AWS, PostgreSQL, MongoDB, Zapier, Make, Jest, PHPUnit, and Figma.'
      ],
      ctaLabel: 'Open the capability matrix',
      ctaHref: '#skills',
      tags: ['AI orchestration', 'APIs', 'Cloud', 'Design systems']
    },
    {
      id: 'leather',
      title: 'Leatherwork Bench',
      kicker: 'Hand-crafted side quest',
      description: 'Leather creation is the tactile counterweight to software: measured cuts, patient stitching, burnished edges, and objects that improve through use.',
      points: [
        'I enjoy the precision and restraint of working with a physical material that cannot simply be undone.',
        'The bench represents craft, durability, and the satisfaction of making something useful with your hands.',
        'It is also a useful reminder that good products, physical or digital, are finished in the details.'
      ],
      ctaLabel: 'See more beyond code',
      ctaHref: '#beyond',
      tags: ['Leather creations', 'Craftsmanship', 'Handmade']
    },
    {
      id: 'guitar',
      title: 'Bard Corner',
      kicker: 'Instrument',
      description: 'A quieter corner for trading strict types and deployment pipelines for chord shapes, rhythm, and imperfect practice sessions.',
      points: [
        'The guitar is a recurring reset ritual: a few minutes of sound can reorganize a whole day of thinking.',
        'Tap the notes below and make the tavern hum.'
      ],
      ctaLabel: 'Visit the music card',
      ctaHref: '#beyond',
      tags: ['Guitar', 'Music', 'Practice']
    },
    {
      id: 'boardgames',
      title: 'Game Table',
      kicker: 'Board games',
      description: 'Board games are structured chaos around a table: rules, negotiation, probability, tactics, and the occasional betrayal disguised as a friendly trade.',
      points: [
        'I enjoy games that reward systems thinking without removing the social unpredictability of the table.',
        'The table is also a good mirror for product design: constraints, incentives, feedback loops, and player experience.'
      ],
      ctaLabel: 'See the full interests ledger',
      ctaHref: '#beyond',
      tags: ['Board games', 'Strategy', 'Systems thinking']
    },
    {
      id: 'spurs',
      title: 'COYS Corner',
      kicker: 'Tottenham Hotspur',
      description: 'A lifelong experiment in belief propagation: navy shirt, high line, injury-time entropy, and unconditional commitment to the next matchday.',
      points: [
        'The scarf wall is deliberately understated: no crest needed when the colors and the emotional damage already identify the club.',
        'Come On You Spurs.'
      ],
      ctaLabel: 'Open the tactics board',
      ctaHref: '#beyond',
      tags: ['Tottenham Hotspur', 'COYS', 'Matchday']
    },
    {
      id: 'contact',
      title: 'Message Door',
      kicker: 'Next move',
      description: 'If you have an ambitious AI system to build, a difficult workflow to automate, or a product that needs someone comfortable across architecture and execution, the door is open.',
      points: [
        'Email: mohamedbenothman2@gmail.com',
        'Based in Manouba, Tunisia, with experience working remotely with teams in the US and Canada.',
        'Education: Bachelor’s degree in Computer Science, ISAMM, 2019 — 2022.'
      ],
      ctaLabel: 'Open the CV',
      ctaHref: 'assets/Resume_Mohamed_Ben_Othman.pdf',
      tags: ['Contact', 'CV', 'Collaboration']
    }
  ];

  readonly stats = [
    { value: '4+', label: 'years shipping software' },
    { value: '3', label: 'AI products architected' },
    { value: '1', label: 'startup founded' }
  ];

  readonly principles = [
    {
      title: 'Agentic by design',
      text: 'I build systems that reason over context, choose actions, and close operational loops instead of stopping at chat responses.'
    },
    {
      title: 'Full-stack ownership',
      text: 'From product strategy and interfaces to backend architecture, integrations, infrastructure, and deployment pipelines.'
    },
    {
      title: 'Production-minded AI',
      text: 'RAG, orchestration, evaluation, automation, and resilient software engineering treated as one coherent discipline.'
    }
  ];

  readonly experience: ExperienceItem[] = [
    {
      company: 'Arisaka',
      role: 'Founder / AI Systems Engineer',
      location: 'Sousse, Tunisia',
      period: 'Apr 2025 — Present',
      summary: 'Founded a software company focused on AI-powered business operations and autonomous agents.',
      bullets: [
        'Secured Startup Act funding, AIR recognition, and development support for product development.',
        'Led Dalanda from concept to functional prototype across architecture, frontend, backend, AI integration, infrastructure, and product strategy.',
        'Managed early-stage product development, resource allocation, and collaboration with technical contributors.'
      ]
    },
    {
      company: 'AZcare',
      role: 'Backend & AI Developer',
      location: 'Remote, US',
      period: 'May 2025 — Nov 2026',
      summary: 'Built the intelligence and telephony backbone for autonomous calling agents.',
      bullets: [
        'Developed an agentic voicemail assistant with customizable tones, RAG-powered context, dynamic call handling, and automated post-call actions.',
        'Architected the Telnyx-based telephony layer, including SIP integration, call routing, and media streaming for AI-driven calling agents.',
        'Designed an AI decision-making and policy engine to orchestrate autonomous actions and responses.'
      ]
    },
    {
      company: 'UBIAI',
      role: 'Full Stack Web Developer',
      location: 'Remote, US',
      period: 'Nov 2023 — Apr 2025',
      summary: 'Shipped AI workflow tooling for complex legal and financial document operations.',
      bullets: [
        'Built a DAG-based AI application for extracting, annotating, and post-processing information from documents.',
        'Developed a configurable microservice for fine-tuning LLMs up to 13B parameters for client-specific requirements.',
        'Created an API suite for integrations with Zapier and Make, plus a vision inference microservice for multi-file batch processing.',
        'Led a full frontend UX/UI overhaul to improve usability across the application.'
      ]
    },
    {
      company: 'Tsunami IT',
      role: 'Software Developer',
      location: 'Remote, Canada',
      period: 'Aug 2022 — Oct 2023',
      summary: 'Delivered an Agritech ERP and companion mobile app for cattle operations.',
      bullets: [
        'Developed a full-scale cattle management ERP covering feeding, breeding, vaccinations, and veterinary interventions.',
        'Integrated an algorithmic recommendation engine, later enhanced with AI training for farm-specific patterns.',
        'Independently built and published the Android companion application.',
        'Managed AWS infrastructure and CI/CD pipelines for reliable automated releases.'
      ]
    }
  ];

  readonly projects: ProjectItem[] = [
    {
      title: 'AI Bug Triage & Resolution Pipeline',
      theme: 'pipeline',
      description: 'A multi-agent pipeline that triages bug reports and feature requests into ClickUp with AI-classified severity, type, and component tagging.',
      impact: 'A second autonomous agent analyzes codebases semantically, identifies likely root-cause files, creates branches, commits fix plans, and notifies leads through ClickUp and Slack.',
      technologies: ['Multi-agent orchestration', 'Celery', 'OpenRouter', 'GitHub API', 'Slack']
    },
    {
      title: 'Dalanda',
      theme: 'dalanda',
      description: 'An AI-powered, agent-driven HR platform where an intelligent assistant analyzes structured data and documents to execute real-time HRMS operations.',
      impact: 'Designed as an operational assistant rather than a passive chatbot, connecting retrieval, action execution, and HR workflows in one product.',
      technologies: ['RAG', 'EAS pattern', 'Next.js', 'Django', 'FastAPI', 'Tailwind'],
      link: 'https://purpella.arisaka.tn'
    },
    {
      title: 'Assist IT',
      theme: 'assist',
      description: 'A web application matching assistance requesters with IT consultants, built from scratch over three months using a test-driven development approach.',
      impact: 'Included complete UI mockups, AWS-hosted infrastructure, and automated testing pipelines.',
      technologies: ['Angular', 'Laravel', 'PostgreSQL', 'AWS', 'TDD']
    }
  ];

  readonly skillGroups: SkillGroup[] = [
    {
      title: 'AI & Agentic Systems',
      skills: ['LLM fine-tuning', 'Agentic workflows', 'RAG', 'Prompt engineering', 'AI orchestration', 'Multi-agent systems', 'Conversational AI', 'ESA systems']
    },
    {
      title: 'Automation & Integrations',
      skills: ['Zapier', 'Make', 'API development', 'Workflow automation', 'Third-party integrations']
    },
    {
      title: 'Languages & Frameworks',
      skills: ['TypeScript', 'Python', 'JavaScript', 'Go', 'PHP', 'Angular', 'Next.js', 'Django', 'Laravel', 'Express.js']
    },
    {
      title: 'Cloud, Data & Quality',
      skills: ['AWS', 'CI/CD', 'PostgreSQL', 'MongoDB', 'MySQL', 'Jest', 'PHPUnit', 'ESLint', 'SonarQube']
    },
    {
      title: 'Design',
      skills: ['Figma', 'Design systems', 'Responsive UI/UX']
    }
  ];

  readonly guitarNotes: GuitarNote[] = [
    { label: 'E', file: 'ee_note.mp3' },
    { label: 'B', file: 'B_note.mp3' },
    { label: 'G', file: 'G_note.mp3' },
    { label: 'D', file: 'D_note.mp3' },
    { label: 'A', file: 'A_note.mp3' },
    { label: 'E', file: 'E_note.mp3' }
  ];

  readonly formation: FormationPlayer[] = [
    { label: 'GK', x: 50, y: 91 },
    { label: 'LB', x: 15, y: 72 },
    { label: 'CB', x: 38, y: 76 },
    { label: 'CB', x: 62, y: 76 },
    { label: 'RB', x: 85, y: 72 },
    { label: 'CM', x: 35, y: 54 },
    { label: 'CM', x: 65, y: 54 },
    { label: 'LW', x: 17, y: 32 },
    { label: 'AM', x: 50, y: 37 },
    { label: 'RW', x: 83, y: 32 },
    { label: 'ST', x: 50, y: 15 }
  ];

  @ViewChild(TavernSceneComponent) private tavernScene?: TavernSceneComponent;

  private revealObserver?: IntersectionObserver;
  private sectionObserver?: IntersectionObserver;

  constructor(private readonly host: ElementRef<HTMLElement>) { }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    document.documentElement.style.setProperty('--pointer-x', `${event.clientX}px`);
    document.documentElement.style.setProperty('--pointer-y', `${event.clientY}px`);
  }

  ngAfterViewInit(): void {
    this.setupRevealAnimations();
    this.setupSectionSpy();
  }

  ngOnDestroy(): void {
    this.revealObserver?.disconnect();
    this.sectionObserver?.disconnect();
  }

  playNote(file: string): void {
    const audio = new Audio(`assets/sounds/${file}`);
    audio.currentTime = 0;
    void audio.play().catch(() => undefined);
  }


  openTavernPanel(id: string): void {
    this.activeTavernPanel = this.tavernPanels.find((panel) => panel.id === id) ?? null;
    this.tavernScene?.focusHotspot(id);
  }

  closeTavernPanel(): void {
    this.activeTavernPanel = null;
    this.tavernScene?.resetView();
  }

  @HostListener('document:keydown.escape')
  onEscapePressed(): void {
    if (this.activeTavernPanel) {
      this.closeTavernPanel();
    }
  }

  private setupRevealAnimations(): void {
    const elements = this.host.nativeElement.querySelectorAll<HTMLElement>('[data-reveal]');

    if (!('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('is-visible'));
      return;
    }

    this.revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          this.revealObserver?.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });

    elements.forEach((element) => this.revealObserver?.observe(element));
  }

  private setupSectionSpy(): void {
    const sections = this.host.nativeElement.querySelectorAll<HTMLElement>('[data-section]');

    if (!('IntersectionObserver' in window)) {
      return;
    }

    this.sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          this.activeSection = entry.target.id;
        }
      });
    }, { rootMargin: '-32% 0px -58% 0px' });

    sections.forEach((section) => this.sectionObserver?.observe(section));
  }
}
