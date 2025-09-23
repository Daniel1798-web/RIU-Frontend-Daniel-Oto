import { Component, signal, output, computed, inject, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { HeroCardStateService } from '../hero-card/hero-card.service';
import { RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-hero-search',
  standalone: true,
  imports: [
    FormsModule,
    RouterModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './hero-search.component.html',
  styleUrls: ['./hero-search.component.scss'],
})
export class HeroSearchComponent implements OnDestroy {
  readonly searchTerm = signal<string>('');
  readonly searchTermChange = output<string>();

  private readonly heroCardState = inject(HeroCardStateService);

  readonly editable = computed(() => this.heroCardState.editable());

  private readonly destroy$ = new Subject<void>();

  private extractInputValue(event: Event): string {
    return (event.target as HTMLInputElement).value.trim();
  }

  onSearchChange(event: Event): void {
    const value = this.extractInputValue(event);
    this.searchTerm.set(value);
    this.searchTermChange.emit(value);
  }

  onClearSearch(): void {
    this.searchTerm.set('');
    this.searchTermChange.emit('');
  }

  toggleEditable(): void {
    this.heroCardState.editable.update((v) => !v);
  }

  enableEditing(): void {
    this.heroCardState.editable.set(true);
  }

  disableEditing(): void {
    this.heroCardState.editable.set(false);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
