import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatDialog } from '@angular/material/dialog';
import { HeroEditComponent } from './hero-edit.component';
import { HeroService } from '../../services/heroService/hero.service';
import { SpinnerService } from '../../services/spinerService/spinner-service';
import { StorageService } from '../../../core/services/storage.service';
import { ActivatedRoute } from '@angular/router';
import { Hero } from '../../models/hero.model';

describe('HeroEditComponent', () => {
  let component: HeroEditComponent;
  let fixture: ComponentFixture<HeroEditComponent>;
  let heroServiceSpy: jasmine.SpyObj<HeroService>;
  let spinnerServiceSpy: jasmine.SpyObj<SpinnerService>;
  let dialogSpy: jasmine.SpyObj<MatDialog>;
  let storageServiceSpy: jasmine.SpyObj<StorageService>;

  beforeEach(async () => {
    heroServiceSpy = jasmine.createSpyObj('HeroService', ['updateHero'], { heroes: () => [] });
    spinnerServiceSpy = jasmine.createSpyObj('SpinnerService', ['show', 'hide']);
    dialogSpy = jasmine.createSpyObj('MatDialog', ['open']);
    storageServiceSpy = jasmine.createSpyObj('StorageService', ['getBranchs'], {
      getBranchs: () => ['NY', 'LA'],
    });

    await TestBed.configureTestingModule({
      imports: [HeroEditComponent, RouterTestingModule],
      providers: [
        { provide: HeroService, useValue: heroServiceSpy },
        { provide: SpinnerService, useValue: spinnerServiceSpy },
        { provide: MatDialog, useValue: dialogSpy },
        { provide: StorageService, useValue: storageServiceSpy },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '1' } } } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HeroEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate stay duration correctly', () => {
    const today = new Date();
    const hero: Hero = {
      checkIn: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1),
      checkOut: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 5),
    } as Hero;

    Object.defineProperty(component, 'currentHero', {
      get: () => () => hero,
    });

    const duration = component.getStayDuration();
    expect(duration).toBe(4);
  });

  it('should detect date errors when checkOut before checkIn', () => {
    const today = new Date();
    const hero: Hero = {
      checkIn: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 5),
      checkOut: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1),
    } as Hero;

    Object.defineProperty(component, 'currentHero', {
      get: () => () => hero,
    });

    expect(component.hasDateErrors()).toBeTrue();
    expect(component.getDateErrorMessage()).toContain('La fecha de salida debe ser posterior');
  });
});
