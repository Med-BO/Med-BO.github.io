import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy } from '@angular/core';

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

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements AfterViewInit, OnDestroy {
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
