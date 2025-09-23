import { Component, Input, computed, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Hero } from '../../models/hero.model';
import { HeroService } from '../../services/heroService/hero.service';
import { HeroCardStateService } from './hero-card.service';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { RouterModule } from '@angular/router';
import { SpinnerService } from '../../services/spinerService/spinner-service';

@Component({
  selector: 'app-hero-card',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatIconModule],
  templateUrl: './hero-card.component.html',
  styleUrls: ['./hero-card.component.scss'],
})
export class HeroCardComponent implements OnInit {
  private HeroService = inject(HeroService);

  @Input({ required: true }) hero!: Hero;

  heroCardState = inject(HeroCardStateService);

  editable = computed(() => this.heroCardState.editable());
  dialog = inject(MatDialog);

  constructor(private spinnerService: SpinnerService) {}

  ngOnInit() {
    console.log(this.editable);
  }

  openDeleteDialog(heroId: number) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Confirmar eliminación',
        message: `¿Estás seguro de que deseas eliminar al huésped ${this.hero.name}?`,
        cancelText: 'Cancelar',
        confirmText: 'Eliminar',
      },
    });

    dialogRef.afterClosed().subscribe((result: boolean) => {
      if (result) {
        this.spinnerService.show();

        setTimeout(() => {
          this.HeroService.deleteHero(heroId);
          this.spinnerService.hide();
        }, 2500);
      }
    });
  }
}
