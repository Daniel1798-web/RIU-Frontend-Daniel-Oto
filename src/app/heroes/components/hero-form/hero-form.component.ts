import { Component, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { Hero } from '../../models/hero.model';
import { HeroService } from '../../services/heroService/hero.service';
import { StorageService } from '@core/services/storage.service';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { SpinnerService } from '../../services/spinerService/spinner-service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-hero-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatIconModule,
  ],
  templateUrl: './hero-form.component.html',
  styleUrls: ['./hero-form.component.scss'],
})
export class HeroFormComponent implements OnDestroy {
  private heroService = inject(HeroService);
  private spinnerService = inject(SpinnerService);
  private branch = inject(StorageService);
  private router = inject(Router);
  dialog = inject(MatDialog);
  private destroy$ = new Subject<void>();

  roomOptions = ['Single', 'Double', 'Suite', 'Deluxe'] as const;
  branchOptions = this.branch.getBranchs();

  minCheckInDate = new Date();
  maxCheckInDate = new Date();
  minCheckOutDate = new Date();
  maxCheckOutDate = new Date();

  newHero: Hero = {
    id: Date.now(),
    name: '',
    universe: '',
    image: 'assets/superHeroesImg/UnsungHero.jpg',
    description: 'default',
    roomPreference: 'Single',
    checkIn: new Date(),
    checkOut: new Date(),
    branch: '',
  };

  constructor() {
    this.maxCheckInDate.setFullYear(this.maxCheckInDate.getFullYear() + 1);
    this.maxCheckOutDate.setFullYear(this.maxCheckOutDate.getFullYear() + 1);
    this.minCheckOutDate.setDate(this.minCheckOutDate.getDate() + 1);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  saveHero() {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Confirmar creación de huesped',
        message: `¿Estás seguro de que deseas cargar al huésped ${this.newHero.name}?`,
        cancelText: 'Seguir creando',
        confirmText: 'Crear',
      },
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe((result: boolean) => {
        if (result) {
          this.spinnerService.show();

          setTimeout(() => {
            this.heroService.addHero(this.newHero);
            this.spinnerService.hide();
            this.router.navigate(['/heroes']);
          }, 2500);
        }
      });
  }

  cancelCreate() {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Cancelar creación de nuevo huesped',
        message: '¿Estás seguro que deseas cancelar la creación?',
        cancelText: 'Seguir creando',
        confirmText: 'Cancelar',
      },
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe((result: boolean) => {
        if (result) this.router.navigate(['/heroes']);
      });
  }

  onImageSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        this.newHero.image = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  getStayDuration(): number {
    if (!this.newHero.checkIn || !this.newHero.checkOut) return 0;
    const diff = this.newHero.checkOut.getTime() - this.newHero.checkIn.getTime();
    return diff > 0 ? Math.ceil(diff / (1000 * 60 * 60 * 24)) : 0;
  }

  hasDateErrors(): boolean {
    return (
      !this.newHero.checkIn ||
      !this.newHero.checkOut ||
      this.newHero.checkOut <= this.newHero.checkIn
    );
  }

  getRoomIcon(option: string): string {
    switch (option) {
      case 'Standard':
        return 'hotel';
      case 'Deluxe':
        return 'star';
      case 'Suite':
        return 'king_bed';
      default:
        return 'bed';
    }
  }
}
