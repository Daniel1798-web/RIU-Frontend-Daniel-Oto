import { Injectable } from '@angular/core';
import { Hero } from '../../heroes/models/hero.model';
import { Branch } from '../../shared/models/branch.model';

@Injectable({ providedIn: 'root' })
export class StorageService {
  getBranchs(): Branch[] {
    return [
      { code: 'CUN', name: 'RIU Cancún', location: 'Cancún, México', icon: 'beach_access' },
      { code: 'MAD', name: 'RIU Madrid', location: 'Madrid, España', icon: 'location_city' },
      { code: 'NYC', name: 'RIU Nueva York', location: 'Manhattan, NY', icon: 'location_city' },
      { code: 'LA', name: 'RIU Los Ángeles', location: 'Hollywood, CA', icon: 'wb_sunny' },
      { code: 'MIA', name: 'RIU Miami', location: 'South Beach, FL', icon: 'beach_access' },
      { code: 'SF', name: 'RIU San Francisco', location: 'Bay Area, CA', icon: 'domain' },
      { code: 'CHI', name: 'RIU Chicago', location: 'Downtown, IL', icon: 'account_balance' },
    ];
  }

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
