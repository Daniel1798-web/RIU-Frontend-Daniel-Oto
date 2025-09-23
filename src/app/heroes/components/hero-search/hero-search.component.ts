import { Component, signal, output, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { HeroCardStateService } from '../hero-card/hero-card.service';
import { RouterModule } from '@angular/router';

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
  styleUrl: './hero-search.component.scss',
})
export class HeroSearchComponent {
  searchTerm = signal<string>('');
  searchTermChange = output<string>();

  heroCardState = inject(HeroCardStateService);

  editable = computed(() => this.heroCardState.editable());

  private extractInputValue = (event: Event): string =>
    (event.target as HTMLInputElement).value.trim();

  onSearchChange = (event: Event): void => {
    const value = this.extractInputValue(event);
    this.searchTerm.set(value);
    this.searchTermChange.emit(value);
  };

  onClearSearch = (): void => {
    this.searchTerm.set('');
    this.searchTermChange.emit('');
  };

  toggleEditable() {
    this.heroCardState.editable.update((v) => !v);
  }

  enableEditing() {
    this.heroCardState.editable.set(true);
  }

  disableEditing() {
    this.heroCardState.editable.set(false);
  }
}
