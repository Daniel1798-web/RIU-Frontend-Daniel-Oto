import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class HeroCardStateService {
  editable = signal(false);
}
