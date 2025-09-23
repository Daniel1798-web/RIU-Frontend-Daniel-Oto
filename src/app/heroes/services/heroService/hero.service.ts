import { computed, inject, Injectable, signal } from '@angular/core';
import { Hero } from '../../models/hero.model';
import { StorageService } from '../../../core/services/storage.service';
@Injectable({ providedIn: 'root' })
export class HeroService {
  storageService = inject(StorageService);

  heroes = signal<Hero[]>(this.loadHeroes());

  private loadHeroes(): Hero[] {
    try {
      const saved = localStorage.getItem('heroes');
      if (saved) return JSON.parse(saved);
    } catch {
      console.warn('LocalStorage corrupt, usando defaults');
    }
    return this.storageService.getDefaultHeroes();
  }

  getHeroes = computed(() => this.heroes());
  getHeroById = (id: number) => computed(() => this.heroes().find((h) => h.id === id));

  addHero(hero: Hero) {
    this.heroes.update((list) => [...list, hero]);
    this.saveHeroes();
  }

  updateHero(updatedHero: Hero) {
    this.heroes.update((list) => list.map((h) => (h.id === updatedHero.id ? updatedHero : h)));
    this.saveHeroes();
  }

  deleteHero(id: number) {
    this.heroes.update((list) => list.filter((h) => h.id !== id));
    this.saveHeroes();
  }

  searchHeroes(query: string): Hero[] {
    return this.heroes().filter((h) => h.name.toLowerCase().includes(query.toLowerCase()));
  }

  private saveHeroes() {
    localStorage.setItem('heroes', JSON.stringify(this.heroes()));
  }
}
