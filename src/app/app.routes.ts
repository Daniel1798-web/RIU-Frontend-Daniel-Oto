import { Routes } from '@angular/router';
import { HeroListComponent } from './heroes/components/hero-list/hero-list.component';
import { HeroFormComponent } from './heroes/components/hero-form/hero-form.component';
import { HeroEditComponent } from './heroes/components/hero-edit/hero-edit.component';
import { NotFoundComponent } from './shared/components/not-found/not-found.component';
export const routes: Routes = [
  { path: '', redirectTo: 'heroes', pathMatch: 'full' },
  {
    path: 'heroes',
    children: [
      { path: '', component: HeroListComponent },
      { path: 'new', component: HeroFormComponent },
      { path: ':id/edit', component: HeroEditComponent },
    ],
  },
  { path: '**', component: NotFoundComponent },
];
