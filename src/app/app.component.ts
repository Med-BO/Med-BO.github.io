import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit } from '@angular/core';

interface ExperienceItem {
  company: string;
  role: string;
  location: string;
  period: string;
  summary: string;
  bullets: string[];
  logo?: string;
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

type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'portfolio-theme';

const THEME_COLORS: Record<ThemeMode, string> = {
  light: '#f2f6f5',
  dark: '#10191e'
};

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit, AfterViewInit, OnDestroy {
  title = 'Mohamed Ben Othman — AI Agent Systems Engineer';
  activeSection = 'home';

  readonly navItems = [
    { id: 'home', label: 'Home' },
    { id: 'experience', label: 'Experience' },
    { id: 'projects', label: 'Projects' },
    { id: 'skills', label: 'Skills' },
    { id: 'beyond', label: 'Beyond Code' },
    { id: 'contact', label: 'Contact' }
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
      text: 'RAG, orchestration, evaluation, automation, developer infrastructure, and resilient software engineering treated as one coherent discipline.'
    },
    {
      title: 'Clear collaboration',
      text: 'Kindness and clear communication are part of the engineering process, not an afterthought.'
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
      company: 'VaraiLabs (formerly AZcare)',
      role: 'Software Developer',
      logo: 'assets/images/companies-logo/azcare.png',
      location: 'Remote, US',
      period: 'May 2025 — Dec 2026',
      summary: 'Built the intelligence and telephony backbone for autonomous calling agents.',
      bullets: [
        'Developed an agentic voicemail assistant with customizable conversation tones, RAG-powered context, dynamic call handling, and automated post-call actions.',
        'Architected the Telnyx-based telephony layer, including SIP integration, call routing, and media streaming for AI-driven calling agents.',
        'Designed and developed an AI decision-making and policy engine to orchestrate autonomous actions and responses.'
      ]
    },
    {
      company: 'UbiAI',
      role: 'Full Stack Web Developer',
      logo: 'assets/images/companies-logo/Logo_ubiai.svg',
      location: 'Remote, US',
      period: 'Nov 2023 — Apr 2025',
      summary: 'Shipped AI workflow tooling for complex legal and financial document operations.',
      bullets: [
        'Built a full-stack AI application for designing custom DAG-based workflows that extract, annotate, and post-process information from legal and financial documents.',
        'Developed a configurable microservice for fine-tuning small LLMs up to 13B parameters, enabling clients to tailor model behavior without training from scratch.',
        'Built a comprehensive API suite for integrations with third-party automation platforms, including Zapier and Make.',
        'Developed a vision inference microservice supporting multi-file batch processing for document-based AI workflows.',
        'Led a full frontend UX/UI overhaul, redesigning the application interface to improve usability.'
      ]
    },
    {
      company: 'Tsunami IT',
      role: 'Full Stack Developer',
      logo: 'assets/images/companies-logo/tsunamiit.png',
      location: 'Remote, Canada',
      period: 'Feb 2022 — Oct 2023',
      summary: 'Delivered an Agritech ERP and companion mobile app for cattle operations after joining as a full-stack web developer.',
      bullets: [
        'Developed a full-scale Agritech ERP for cattle management, tracking feeding, breeding, vaccinations, and veterinary interventions across herds.',
        'Integrated an algorithm-based feeding and breeding recommendation engine, later enhanced with AI training to improve accuracy and adapt to farm-specific patterns.',
        'Independently built and published an Android companion application that extended farm management capabilities to mobile users.',
        'Managed AWS cloud infrastructure and CI/CD pipelines, automating deployment and testing for reliable, consistent releases.'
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
      skills: ['AWS', 'DevOps', 'CI/CD', 'PostgreSQL', 'MongoDB', 'MySQL', 'Jest', 'PHPUnit', 'ESLint', 'SonarQube']
    },
    {
      title: 'Design & Growth',
      skills: ['Figma', 'Design systems', 'Responsive UI/UX', 'SEO & AEO']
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

  theme: ThemeMode = 'light';

  private sectionObserver?: IntersectionObserver;

  constructor(private readonly host: ElementRef<HTMLElement>) { }

  get nextThemeLabel(): string {
    return this.theme === 'dark' ? 'Light' : 'Dark';
  }

  ngOnInit(): void {
    this.theme = this.getInitialTheme();
    this.applyTheme(this.theme);
  }

  ngAfterViewInit(): void {
    this.setupSectionSpy();
  }

  ngOnDestroy(): void {
    this.sectionObserver?.disconnect();
  }

  toggleTheme(): void {
    this.theme = this.theme === 'dark' ? 'light' : 'dark';
    this.applyTheme(this.theme);

    window.localStorage.setItem(THEME_STORAGE_KEY, this.theme);
  }

  playNote(file: string): void {
    const audio = new Audio(`assets/sounds/${file}`);
    audio.currentTime = 0;
    void audio.play().catch(() => undefined);
  }

  private getInitialTheme(): ThemeMode {
    try {
      const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);

      if (storedTheme === 'light' || storedTheme === 'dark') {
        return storedTheme;
      }
    } catch (error) {}

    return 'light';
  }

  private applyTheme(theme: ThemeMode): void {
    document.documentElement.dataset['theme'] = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme]);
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
