import { Component, Input, computed, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Hero } from '../../models/hero.model';
import { HeroService } from '../../services/hero.service';
import { HeroCardStateService } from './hero-card.service';

@Component({
  selector: 'app-hero-card',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule],
  templateUrl: './hero-card.component.html',
  styleUrls: ['./hero-card.component.scss'],
})
export class HeroCardComponent implements OnInit {
  private HeroService = inject(HeroService);

  @Input({ required: true }) hero!: Hero;

  heroCardState = inject(HeroCardStateService);

  editable = computed(() => this.heroCardState.editable());
  ngOnInit() {
    console.log(this.editable);
  }
  deleteHero(id: number) {
    this.HeroService.deleteHero(id);
  }
}
