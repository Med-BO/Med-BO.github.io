import { CommonModule } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    window.localStorage.removeItem('portfolio-theme');

    if (!document.querySelector('meta[name="theme-color"]')) {
      const themeColorMeta = document.createElement('meta');
      themeColorMeta.name = 'theme-color';
      document.head.appendChild(themeColorMeta);
    }

    await TestBed.configureTestingModule({
      imports: [CommonModule],
      declarations: [AppComponent],
    }).compileComponents();
  });

  afterEach(() => {
    window.localStorage.removeItem('portfolio-theme');
    delete document.documentElement.dataset['theme'];
    document.querySelector('meta[name="theme-color"]')?.remove();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the hero headline', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('AI systems that move products');
  });

  it('should default to the light theme', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.theme).toBe('light');
    expect(document.documentElement.dataset['theme']).toBe('light');
  });

  it('should toggle and persist the theme', () => {
    window.localStorage.setItem('portfolio-theme', 'light');
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    fixture.componentInstance.toggleTheme();

    expect(fixture.componentInstance.theme).toBe('dark');
    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe('#171310');
    expect(window.localStorage.getItem('portfolio-theme')).toBe('dark');
  });
});
