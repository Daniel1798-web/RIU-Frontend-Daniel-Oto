import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeroCardComponent } from '../hero-card/hero-card.component';
import { HeroSearchComponent } from '../hero-search/hero-search.component';
import { HeroService } from '../../services/heroService/hero.service';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-hero-list',
  standalone: true,
  imports: [CommonModule, HeroCardComponent, HeroSearchComponent, MatIconModule],
  templateUrl: './hero-list.component.html',
  styleUrls: ['./hero-list.component.scss'],
})
export class HeroListComponent {
  private HeroService = inject(HeroService);
  heroes = this.HeroService.heroes;
  editable = signal(false);
  searchTerm = signal<string>('');

  filteredHeroes = computed(() => {
    const term = this.searchTerm().toLowerCase();
    if (!term) return this.heroes();

    return this.heroes().filter((hero) => hero.name.toLowerCase().includes(term));
  });

  onSearchTermChange(term: string) {
    this.searchTerm.set(term);
  }
}
