import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HeroListComponent } from './hero-list.component';
import { HeroService } from '../../services/heroService/hero.service';
import { RouterTestingModule } from '@angular/router/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { HeroCardComponent } from '../hero-card/hero-card.component';
import { HeroSearchComponent } from '../hero-search/hero-search.component';
import { MatIconModule } from '@angular/material/icon';

describe('HeroListComponent', () => {
  let component: HeroListComponent;
  let fixture: ComponentFixture<HeroListComponent>;
  let heroService: HeroService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        HeroListComponent,
        RouterTestingModule,
        HeroCardComponent,
        HeroSearchComponent,
        MatIconModule,
      ],
      providers: [HeroService, { provide: ActivatedRoute, useValue: { params: of({}) } }],
    }).compileComponents();

    fixture = TestBed.createComponent(HeroListComponent);
    component = fixture.componentInstance;
    heroService = TestBed.inject(HeroService);

    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return all heroes if searchTerm is empty', () => {
    component.searchTerm.set('');
    const heroes = component.filteredHeroes();
    expect(heroes.length).toBe(heroService.heroes().length);
  });

  it('should filter heroes based on searchTerm', () => {
    const heroName = heroService.heroes()[0].name;
    component.searchTerm.set(heroName);
    const filtered = component.filteredHeroes();
    expect(filtered.every((h) => h.name.includes(heroName))).toBeTrue();
  });

  it('should toggle editable signal', () => {
    expect(component.editable()).toBeFalse();
    component.editable.set(true);
    expect(component.editable()).toBeTrue();
  });
});
