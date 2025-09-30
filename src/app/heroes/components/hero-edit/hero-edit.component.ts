import { Component, computed, inject, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HeroService } from '../../services/heroService/hero.service';
import { Hero } from '../../models/hero.model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule, MatDatepickerInputEvent } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { StorageService } from '../../../core/services/storage.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { SpinnerService } from '../../services/spinerService/spinner-service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-hero-edit',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatIconModule,
    MatCardModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './hero-edit.component.html',
  styleUrls: ['./hero-edit.component.scss'],
})
export class HeroEditComponent implements OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private heroService = inject(HeroService);
  private spinnerService = inject(SpinnerService);
  private branch = inject(StorageService);
  private dialog = inject(MatDialog);
  private destroy$ = new Subject<void>();

  heroes = this.heroService.heroes;
  heroId: number;
  roomOptions = ['Single', 'Double', 'Suite', 'Deluxe'] as const;
  branchOptions = this.branch.getBranchs();
  minCheckInDate = new Date();
  maxCheckInDate = new Date();
  minCheckOutDate = new Date();
  maxCheckOutDate = new Date();

  currentHero = computed<Hero | null>(() => {
    return this.heroes().find((h) => h.id === this.heroId) ?? null;
  });

  constructor() {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.heroId = idParam ? +idParam : 0;

    this.maxCheckInDate.setFullYear(this.maxCheckInDate.getFullYear() + 1);
    this.maxCheckOutDate.setFullYear(this.maxCheckOutDate.getFullYear() + 1);

    this.minCheckOutDate.setDate(this.minCheckOutDate.getDate() + 1);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onCheckInChange(event: MatDatepickerInputEvent<Date>): void {
    if (event.value) {
      const checkInDate = new Date(event.value);

      this.minCheckOutDate = new Date(checkInDate);
      this.minCheckOutDate.setDate(this.minCheckOutDate.getDate() + 1);

      const hero = this.currentHero();
      if (hero && hero.checkOut) {
        const currentCheckOut = new Date(hero.checkOut);
        if (currentCheckOut <= checkInDate) {
          hero.checkOut = new Date(this.minCheckOutDate);
        }
      }
    }
  }

  onCheckOutChange(event: MatDatepickerInputEvent<Date>): void {
    if (event.value) {
      const checkOutDate = new Date(event.value);
      const hero = this.currentHero();

      if (hero && hero.checkIn) {
        const checkInDate = new Date(hero.checkIn);

        if (checkOutDate <= checkInDate) {
          const newCheckIn = new Date(checkOutDate);
          newCheckIn.setDate(newCheckIn.getDate() - 1);
          hero.checkIn = newCheckIn;
        }
      }
    }
  }

  getStayDuration(): number {
    const hero = this.currentHero();
    if (!hero || !hero.checkIn || !hero.checkOut) return 0;

    const checkIn = new Date(hero.checkIn);
    const checkOut = new Date(hero.checkOut);

    if (checkOut <= checkIn) return 0;

    const diffTime = checkOut.getTime() - checkIn.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  hasDateErrors(): boolean {
    const hero = this.currentHero();
    if (!hero || !hero.checkIn || !hero.checkOut) return false;

    const checkIn = new Date(hero.checkIn);
    const checkOut = new Date(hero.checkOut);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return checkIn < today || checkOut <= checkIn || this.getStayDuration() > 365;
  }

  getDateErrorMessage(): string {
    const hero = this.currentHero();
    if (!hero || !hero.checkIn || !hero.checkOut) return '';

    const checkIn = new Date(hero.checkIn);
    const checkOut = new Date(hero.checkOut);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (checkIn < today) return 'La fecha de entrada no puede ser en el pasado';
    if (checkOut <= checkIn) return 'La fecha de salida debe ser posterior a la entrada';
    return '';
  }

  getRoomIcon(room: string): string {
    const icons: Record<string, string> = {
      Single: 'single_bed',
      Double: 'bed',
      Suite: 'hotel',
      Deluxe: 'king_bed',
    };
    return icons[room] || 'hotel';
  }

  saveHero(): void {
    const hero = this.currentHero();
    if (!hero) return;

    if (this.hasDateErrors()) {
      alert('Por favor, corrige los errores en las fechas antes de guardar.');
      return;
    }

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Confirmar actualización',
        message: `¿Estás seguro de que deseas actualizar al huésped ${hero.name}?`,
        cancelText: 'Cancelar',
        confirmText: 'Actualizar',
      },
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe((result: boolean) => {
        if (result) {
          this.spinnerService.show();

          setTimeout(() => {
            this.heroService.updateHero(hero);
            this.spinnerService.hide();
            this.router.navigate(['/heroes']);
          }, 2500);
        }
      });
  }

  cancelEdit(): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Cancelar edición',
        message: '¿Estás seguro que deseas cancelar los cambios?',
        cancelText: 'Seguir editando',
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
}
