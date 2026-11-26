import { Dialog, DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectionStrategy, Component, computed, HostListener, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { availableCategories, categoryById, searchTools, Tool, toolById, tools } from '../core/catalog';
import { AppState } from '../core/state';
import { IconComponent } from '../shared/icon';

@Component({
  selector: 'dk-command-menu',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="command-menu">
      <div class="command-input">
        <dk-icon name="search" />
        <input cdkFocusInitial type="search" [attr.aria-label]="state.t('Buscar en todas las herramientas','Search all tools')"
          [placeholder]="state.t('Buscar herramientas…','Search tools…')" (input)="search($any($event.target).value)"
          (keydown)="handle($event)" aria-controls="command-results">
        <kbd>Esc</kbd>
      </div>
      <div class="command-results" id="command-results" aria-live="polite">
        @if (!results().length) { <p class="empty">{{ state.t('No hay herramientas que coincidan.','No matching tools.') }}</p> }
        @for (tool of results(); track tool.id; let index = $index) {
          <button type="button" [class.command-active]="active() === index" (pointerenter)="active.set(index)" (click)="choose(tool)">
            <dk-icon [name]="tool.icon" /><span>{{ state.label(tool.name) }}<small>{{ state.label(category(tool.category)!.label) }}</small></span>
            <dk-icon name="arrow-right" />
          </button>
        }
      </div>
      <footer><span><kbd>↑</kbd> <kbd>↓</kbd> {{ state.t('Navegar','Navigate') }}</span><span><kbd>↵</kbd> {{ state.t('Abrir','Open') }}</span></footer>
    </div>
  `,
})
export class CommandMenuComponent {
  readonly state = inject(AppState);
  private readonly ref = inject(DialogRef<Tool>);
  readonly category = categoryById;
  readonly results = signal<Tool[]>(tools.slice(0, 8));
  readonly active = signal(0);

  search(value: string) {
    this.results.set(searchTools(value).slice(0, 12));
    this.active.set(0);
  }
  choose(tool: Tool) { this.ref.close(tool); }
  handle(event: KeyboardEvent) {
    const results = this.results();
    if (!results.length) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      this.choose(results[this.active()]);
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.active.update(index => (index + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length);
      requestAnimationFrame(() => document.querySelector('.command-active')?.scrollIntoView({ block: 'nearest' }));
    }
  }
}

@Component({
  selector: 'dk-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.component.html',
})
export class AppComponent {
  readonly state = inject(AppState);
  private readonly router = inject(Router);
  private readonly dialog = inject(Dialog);
  readonly categories = availableCategories;
  readonly collapsed = signal(false);
  readonly mobileOpen = signal(false);
  readonly path = toSignal(this.router.events.pipe(
    filter((event): event is NavigationEnd => event instanceof NavigationEnd),
    map(event => event.urlAfterRedirects.split('?')[0]),
  ), { initialValue: '/' });
  readonly activeCategory = computed(() => {
    const [, page, id] = this.path().split('/');
    return page === 'tool' ? toolById(id)?.category : page === 'category' ? id : undefined;
  });
  readonly location = computed(() => {
    const [, page, id] = this.path().split('/');
    if (page === 'tool') {
      const tool = toolById(id);
      return tool ? this.state.label(tool.name) : this.state.t('Herramienta', 'Tool');
    }
    if (page === 'category') {
      const category = categoryById(id);
      return category ? this.state.label(category.label) : this.state.t('Categoría', 'Category');
    }
    switch (page) {
      case 'favorites': return this.state.t('Favoritos', 'Favorites');
      case 'recent': return this.state.t('Recientes', 'Recent');
      case 'settings': return this.state.t('Configuración', 'Settings');
      case 'privacy': return this.state.t('Privacidad', 'Privacy');
      case 'workflows': return 'Workflows';
      default: return this.state.t('Inicio', 'Home');
    }
  });

  @HostListener('document:keydown', ['$event'])
  shortcut(event: KeyboardEvent) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.openSearch();
    } else if (event.key === 'Escape') this.mobileOpen.set(false);
  }

  openSearch() {
    if (this.dialog.openDialogs.length) return;
    const ref = this.dialog.open<Tool>(CommandMenuComponent, {
      ariaLabel: this.state.t('Paleta de comandos', 'Command palette'),
      panelClass: 'command-overlay',
      width: 'min(560px, calc(100vw - 28px))',
      autoFocus: 'input',
    });
    ref.closed.subscribe(tool => {
      if (tool) void this.router.navigateByUrl(tool.route);
    });
  }
}
