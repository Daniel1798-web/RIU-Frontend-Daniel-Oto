import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HeroListComponent } from './hero-list.component';
import { HeroService } from '../../services/heroService/hero.service';
import { StorageService } from '../../../core/services/storage.service';
import { provideRouter } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { HeroCardComponent } from '../hero-card/hero-card.component';
import { HeroSearchComponent } from '../hero-search/hero-search.component';
import { MatIconModule } from '@angular/material/icon';
import { By } from '@angular/platform-browser';

const heroesMock = [
  {
    id: 1,
    name: 'Spider-Man',
    universe: 'Ultimate',
    image: 'img1',
    roomPreference: 'Suite',
    checkIn: new Date(),
    checkOut: new Date(),
    branch: 'RIU Cancún',
    description: '...',
  },
  {
    id: 2,
    name: 'Adam II',
    universe: '616',
    image: 'img2',
    roomPreference: 'Deluxe',
    checkIn: new Date(),
    checkOut: new Date(),
    branch: 'RIU Madrid',
    description: '...',
  },
  {
    id: 3,
    name: 'Iron Man',
    universe: 'Earth-616',
    image: 'img3',
    roomPreference: 'Suite',
    checkIn: new Date(),
    checkOut: new Date(),
    branch: 'RIU Miami',
    description: '...',
  },
];

describe('HeroListComponent', () => {
  let component: HeroListComponent;
  let fixture: ComponentFixture<HeroListComponent>;
  let heroService: HeroService;

  beforeEach(async () => {
    const storageServiceMock = { getDefaultHeroes: () => heroesMock };

    await TestBed.configureTestingModule({
      imports: [HeroListComponent, HeroCardComponent, HeroSearchComponent, MatIconModule],
      providers: [
        provideRouter([]),
        HeroService,
        { provide: StorageService, useValue: storageServiceMock },
        { provide: ActivatedRoute, useValue: { params: of({}) } },
      ],
    }).compileComponents();

    heroService = TestBed.inject(HeroService);
  });

  function createComponent() {
    fixture = TestBed.createComponent(HeroListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should return all heroes if searchTerm is empty', () => {
    createComponent();
    component.searchTerm.set('');
    const allHeroes = component.filteredHeroes();
    expect(allHeroes.length).toBe(heroService.heroes().length);
  });

  it('should filter heroes based on searchTerm', () => {
    createComponent();
    const term = 'Spider';
    component.searchTerm.set(term);
    const filtered = component.filteredHeroes();
    expect(filtered.length).toBe(1);
    expect(filtered[0].name).toContain(term);
  });

  it('should show "No heroes found" when searchTerm non-empty and filteredHeroes empty', () => {
    createComponent();
    component.searchTerm.set('NoMatch');
    fixture.detectChanges();

    const noResults = fixture.debugElement.query(By.css('.no-results h3'));
    expect(noResults.nativeElement.textContent).toContain('No se encontraron héroes');
  });

  it('should show "No heroes available" when heroes list empty and searchTerm empty', () => {
    spyOn(heroService, 'heroes').and.returnValue([]);
    createComponent();
    component.searchTerm.set('');
    fixture.detectChanges();

    const hostText = fixture.nativeElement.textContent;
    expect(hostText).toContain('No hay héroes disponibles');
  });

  it('should render hero cards when filteredHeroes exist', () => {
    createComponent();
    component.searchTerm.set('');
    fixture.detectChanges();

    const cards = fixture.debugElement.queryAll(By.css('app-hero-card'));
    expect(cards.length).toBe(heroesMock.length);
  });

  it('should update searchTerm on searchTermChange', () => {
    createComponent();
    component.onSearchTermChange('Iron');
    expect(component.searchTerm()).toBe('Iron');
  });

  it('should toggle editable signal', () => {
    createComponent();
    expect(component.editable()).toBeFalse();
    component.editable.set(true);
    expect(component.editable()).toBeTrue();
  });
});
