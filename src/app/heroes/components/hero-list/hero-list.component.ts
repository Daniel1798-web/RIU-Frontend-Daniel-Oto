import { Component, inject, signal, computed, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeroCardComponent } from '../hero-card/hero-card.component';
import { HeroSearchComponent } from '../hero-search/hero-search.component';
import { HeroService } from '../../services/heroService/hero.service';
import { MatIconModule } from '@angular/material/icon';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-hero-list',
  standalone: true,
  imports: [CommonModule, HeroCardComponent, HeroSearchComponent, MatIconModule],
  templateUrl: './hero-list.component.html',
  styleUrls: ['./hero-list.component.scss'],
})
export class HeroListComponent implements OnDestroy {
  private heroService = inject(HeroService);
  heroes = this.heroService.heroes;
  editable = signal(false);
  searchTerm = signal<string>('');

  private destroy$ = new Subject<void>();

  filteredHeroes = computed(() => {
    const term = this.searchTerm().toLowerCase();
    if (!term) return this.heroes();
    return this.heroes().filter((hero) => hero.name.toLowerCase().includes(term));
  });

  onSearchTermChange(term: string) {
    this.searchTerm.set(term);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
