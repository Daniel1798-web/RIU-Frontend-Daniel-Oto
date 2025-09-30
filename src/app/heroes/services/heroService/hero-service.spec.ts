import { TestBed } from '@angular/core/testing';
import { HeroService } from './hero.service';
import { StorageService } from '../../../core/services/storage.service';
import { Hero } from '../../models/hero.model';

describe('HeroService', () => {
  let service: HeroService;
  let storageService: jasmine.SpyObj<StorageService>;

  const mockHeroes: Hero[] = [
    {
      id: 1,
      name: 'Spider-Man',
      universe: 'Earth-616',
      image: 'spiderman.png',
      description: 'Friendly neighborhood hero',
      roomPreference: 'Suite',
      checkIn: new Date('2025-01-01'),
      checkOut: new Date('2025-01-05'),
      branch: 'NYC',
    },
    {
      id: 2,
      name: 'Iron Man',
      universe: 'Earth-616',
      image: 'ironman.png',
      description: 'Genius billionaire',
      roomPreference: 'Deluxe',
      checkIn: new Date('2025-02-01'),
      checkOut: new Date('2025-02-10'),
      branch: 'Malibu',
    },
  ];

  beforeEach(() => {
    const storageSpy = jasmine.createSpyObj('StorageService', ['getDefaultHeroes']);
    storageSpy.getDefaultHeroes.and.returnValue(mockHeroes);

    localStorage.clear();
    spyOn(localStorage, 'setItem');
    spyOn(localStorage, 'getItem').and.returnValue(null);

    TestBed.configureTestingModule({
      providers: [HeroService, { provide: StorageService, useValue: storageSpy }],
    });

    storageService = TestBed.inject(StorageService) as jasmine.SpyObj<StorageService>;
    service = TestBed.inject(HeroService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('loadHeroes', () => {
    it('should load default heroes when localStorage is empty', () => {
      expect(storageService.getDefaultHeroes).toHaveBeenCalled();
      expect(service.heroes().length).toBe(2);
    });

    it('should use default heroes when localStorage is corrupt', () => {
      (localStorage.getItem as jasmine.Spy).and.returnValue('invalid json{{{');
      spyOn(console, 'warn');

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [HeroService, { provide: StorageService, useValue: storageService }],
      });

      const newService = TestBed.inject(HeroService);

      expect(console.warn).toHaveBeenCalledWith('LocalStorage corrupt, usando defaults');
      expect(newService.heroes().length).toBe(2);
    });
  });

  describe('getHeroes', () => {
    it('should return computed heroes signal', () => {
      const heroesSignal = service.getHeroes;
      expect(heroesSignal()).toBe(service.heroes());
    });
  });

  describe('getHeroById', () => {
    it('should return hero by id', () => {
      const heroSignal = service.getHeroById(1);
      const hero = heroSignal();

      expect(hero).toBeDefined();
      expect(hero?.name).toBe('Spider-Man');
    });

    it('should return undefined for non-existent id', () => {
      const heroSignal = service.getHeroById(9999);
      const hero = heroSignal();

      expect(hero).toBeUndefined();
    });
  });

  describe('addHero', () => {
    it('should add a new hero and save to localStorage', () => {
      const newHero: Hero = {
        id: 3,
        name: 'Batman',
        universe: 'DC',
        image: 'batman.png',
        description: 'Dark knight',
        roomPreference: 'Suite',
        checkIn: new Date('2025-03-01'),
        checkOut: new Date('2025-03-05'),
        branch: 'Gotham',
      };

      const initialLength = service.heroes().length;

      service.addHero(newHero);

      expect(service.heroes().length).toBe(initialLength + 1);
      expect(service.heroes()).toContain(newHero);
      expect(localStorage.setItem).toHaveBeenCalledWith('heroes', jasmine.any(String));
    });
  });

  describe('updateHero', () => {
    it('should update an existing hero and save to localStorage', () => {
      const updatedHero: Hero = {
        ...mockHeroes[0],
        name: 'Amazing Spider-Man',
      };

      service.updateHero(updatedHero);

      const hero = service.heroes().find((h) => h.id === 1);
      expect(hero?.name).toBe('Amazing Spider-Man');
      expect(localStorage.setItem).toHaveBeenCalled();
    });

    it('should not affect other heroes when updating', () => {
      const updatedHero: Hero = {
        ...mockHeroes[0],
        name: 'New Name',
      };

      service.updateHero(updatedHero);

      const otherHero = service.heroes().find((h) => h.id === 2);
      expect(otherHero?.name).toBe('Iron Man');
    });
  });

  describe('deleteHero', () => {
    it('should delete a hero by id and save to localStorage', () => {
      const initialLength = service.heroes().length;

      service.deleteHero(1);

      expect(service.heroes().length).toBe(initialLength - 1);
      expect(service.heroes().find((h) => h.id === 1)).toBeUndefined();
      expect(localStorage.setItem).toHaveBeenCalled();
    });

    it('should not affect other heroes when deleting', () => {
      service.deleteHero(1);

      const remainingHero = service.heroes().find((h) => h.id === 2);
      expect(remainingHero).toBeDefined();
      expect(remainingHero?.name).toBe('Iron Man');
    });
  });

  describe('searchHeroes', () => {
    it('should return heroes matching the query', () => {
      const results = service.searchHeroes('spider');

      expect(results.length).toBe(1);
      expect(results[0].name).toBe('Spider-Man');
    });

    it('should be case insensitive', () => {
      const results = service.searchHeroes('IRON');

      expect(results.length).toBe(1);
      expect(results[0].name).toBe('Iron Man');
    });

    it('should return empty array when no match found', () => {
      const results = service.searchHeroes('Batman');

      expect(results.length).toBe(0);
    });

    it('should return all heroes when query is empty', () => {
      const results = service.searchHeroes('');

      expect(results.length).toBe(2);
    });
  });
});
