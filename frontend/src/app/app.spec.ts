import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    localStorage.removeItem('anime-news-theme');
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideRouter([])],
    })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('AnimeNews');
  });

  it('should default to dark mode and persist the selected theme', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    expect(document.body.classList.contains('dark-mode')).toBe(true);

    const toggle = fixture.nativeElement.querySelector('.theme-toggle') as HTMLButtonElement;
    toggle.click();
    fixture.detectChanges();

    expect(document.body.classList.contains('light-mode')).toBe(true);
    expect(localStorage.getItem('anime-news-theme')).toBe('light');
    expect(toggle.getAttribute('aria-label')).toBe('Cambiar a modo oscuro');
  });

  it('should restore the saved theme when the app is created', () => {
    localStorage.setItem('anime-news-theme', 'light');
    const fixture = TestBed.createComponent(App);

    expect(fixture.componentInstance.darkMode()).toBe(false);
    expect(document.body.classList.contains('light-mode')).toBe(true);
  });
});
