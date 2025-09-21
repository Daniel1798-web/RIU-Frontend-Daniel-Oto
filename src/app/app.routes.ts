import { Routes } from '@angular/router';
import { HeroListComponent } from './heroes/components/hero-list/hero-list.component';
import { HeroFormComponent } from './heroes/components/hero-form/hero-form.component';

export const routes: Routes = [
  { path: '', redirectTo: 'heroes', pathMatch: 'full' },
  {
    path: 'heroes',
    children: [
      { path: '', component: HeroListComponent },
      { path: 'new', component: HeroFormComponent },
      { path: ':id/edit', component: HeroFormComponent },
    ],
  },
  { path: '**', redirectTo: 'heroes' },
];
