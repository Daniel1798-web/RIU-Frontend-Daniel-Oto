import { Injectable } from '@angular/core';
import { Hero } from '../../heroes/models/hero.model';

@Injectable({ providedIn: 'root' })
export class StorageService {
  getDefaultHeroes(): Hero[] {
    return [
      {
        id: 1,
        name: 'Spider-Man',
        universe: 'Ultimate Universe (Earth-6160)',
        image: 'assets/superHeroesImg/spidermanPeterParkerCard.png',
        description: `Peter Parker eligió un descanso en RIU Cancún...`,
        roomPreference: 'Suite',
        checkIn: new Date('2025-09-25'),
        checkOut: new Date('2025-09-30'),
        branch: 'RIU Cancún',
      },
      {
        id: 2,
        name: 'Adam II',
        universe: '616',
        image: 'assets/superHeroesImg/AdamCard.jpg',
        description: `Este androide decidió tomarse unos días en RIU Madrid...`,
        roomPreference: 'Deluxe',
        checkIn: new Date('2025-10-05'),
        checkOut: new Date('2025-10-12'),
        branch: 'RIU Madrid',
      },
    ];
  }
}
