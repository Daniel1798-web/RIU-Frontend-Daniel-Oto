import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { HeroEditComponent } from './hero-edit.component';
import { HeroService } from '../../services/heroService/hero.service';
import { SpinnerService } from '../../services/spinerService/spinner-service';
import { StorageService } from '../../../core/services/storage.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Hero } from '../../models/hero.model';
import { MatDatepickerInputEvent } from '@angular/material/datepicker';

describe('HeroEditComponent', () => {
  let component: HeroEditComponent;
  let fixture: ComponentFixture<HeroEditComponent>;
  let heroServiceSpy: jasmine.SpyObj<HeroService>;
  let spinnerServiceSpy: jasmine.SpyObj<SpinnerService>;
  let dialogSpy: jasmine.SpyObj<MatDialog>;
  let storageServiceSpy: jasmine.SpyObj<StorageService>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    heroServiceSpy = jasmine.createSpyObj('HeroService', ['updateHero'], { heroes: () => [] });
    spinnerServiceSpy = jasmine.createSpyObj('SpinnerService', ['show', 'hide']);
    dialogSpy = jasmine.createSpyObj('MatDialog', ['open']);
    storageServiceSpy = jasmine.createSpyObj('StorageService', ['getBranchs'], {
      getBranchs: () => ['NY', 'LA'],
    });
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [HeroEditComponent],
      providers: [
        { provide: HeroService, useValue: heroServiceSpy },
        { provide: SpinnerService, useValue: spinnerServiceSpy },
        { provide: MatDialog, useValue: dialogSpy },
        { provide: StorageService, useValue: storageServiceSpy },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '1' } } } },
        { provide: 'Router', useValue: routerSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HeroEditComponent);
    component = fixture.componentInstance;
    component['router'] = routerSpy;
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

    Object.defineProperty(component, 'currentHero', { get: () => () => hero });
    expect(component.getStayDuration()).toBe(4);
  });

  it('should detect date errors when checkOut before checkIn', () => {
    const today = new Date();
    const hero: Hero = {
      checkIn: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 5),
      checkOut: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1),
    } as Hero;

    Object.defineProperty(component, 'currentHero', { get: () => () => hero });
    expect(component.hasDateErrors()).toBeTrue();
    expect(component.getDateErrorMessage()).toContain('La fecha de salida debe ser posterior');
  });

  it('should not show errors if dates are valid', () => {
    const today = new Date();
    const hero: Hero = {
      checkIn: today,
      checkOut: new Date(today.getTime() + 86400000),
    } as Hero;

    Object.defineProperty(component, 'currentHero', { get: () => () => hero });
    expect(component.hasDateErrors()).toBeFalse();
    expect(component.getStayDuration()).toBe(1);
  });

  it('saveHero should call updateHero if dialog confirmed', fakeAsync(() => {
    const hero: Hero = { name: 'Test Hero' } as Hero;
    Object.defineProperty(component, 'currentHero', { get: () => () => hero });

    const dialogRefSpy = jasmine.createSpyObj({ afterClosed: of(true) });
    dialogSpy.open.and.returnValue(dialogRefSpy);

    component.saveHero();
    tick(2500);

    expect(spinnerServiceSpy.show).toHaveBeenCalled();
    expect(heroServiceSpy.updateHero).toHaveBeenCalledWith(hero);
    expect(spinnerServiceSpy.hide).toHaveBeenCalled();
  }));

  it('saveHero should not call updateHero if dialog cancelled', fakeAsync(() => {
    const hero: Hero = { name: 'Test Hero' } as Hero;
    Object.defineProperty(component, 'currentHero', { get: () => () => hero });

    const dialogRefSpy = jasmine.createSpyObj({ afterClosed: of(false) });
    dialogSpy.open.and.returnValue(dialogRefSpy);

    component.saveHero();
    tick(2500);

    expect(heroServiceSpy.updateHero).not.toHaveBeenCalled();
  }));

  it('cancelEdit should navigate if confirmed', fakeAsync(() => {
    const dialogRefSpy = jasmine.createSpyObj({ afterClosed: of(true) });
    dialogSpy.open.and.returnValue(dialogRefSpy);

    component.cancelEdit();
    tick();

    expect(routerSpy.navigate).toHaveBeenCalledWith(['/heroes']);
  }));

  it('cancelEdit should not navigate if cancelled', fakeAsync(() => {
    const dialogRefSpy = jasmine.createSpyObj({ afterClosed: of(false) });
    dialogSpy.open.and.returnValue(dialogRefSpy);

    component.cancelEdit();
    tick();

    expect(routerSpy.navigate).not.toHaveBeenCalled();
  }));

  it('currentHero returns null when hero not found', () => {
    Object.defineProperty(component, 'heroes', { get: () => () => [] });
    expect(component.currentHero()).toBeNull();
  });

  it('hasDateErrors returns true if checkIn in the past', () => {
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 1);
    const hero: Hero = { checkIn: pastDate, checkOut: new Date() } as Hero;
    Object.defineProperty(component, 'currentHero', { get: () => () => hero });
    expect(component.hasDateErrors()).toBeTrue();
    expect(component.getDateErrorMessage()).toContain('no puede ser en el pasado');
  });

  it('hasDateErrors returns true if stay > 365 days', () => {
    const today = new Date();
    const hero: Hero = {
      checkIn: today,
      checkOut: new Date(today.getFullYear() + 2, today.getMonth(), today.getDate()),
    } as Hero;
    Object.defineProperty(component, 'currentHero', { get: () => () => hero });
    expect(component.hasDateErrors()).toBeTrue();
  });

  it('getRoomIcon returns correct icons for all options', () => {
    expect(component.getRoomIcon('Single')).toBe('single_bed');
    expect(component.getRoomIcon('Double')).toBe('bed');
    expect(component.getRoomIcon('Suite')).toBe('hotel');
    expect(component.getRoomIcon('Deluxe')).toBe('king_bed');
    expect(component.getRoomIcon('Unknown')).toBe('hotel');
  });

  it('onCheckInChange adjusts minCheckOutDate and current checkOut if needed', () => {
    const today = new Date();
    const hero: Hero = { checkIn: today, checkOut: new Date(today.getTime() - 86400000) } as Hero;
    Object.defineProperty(component, 'currentHero', { get: () => () => hero });

    component.onCheckInChange({ value: today } as unknown as MatDatepickerInputEvent<
      Date,
      unknown
    >);
    expect(hero.checkOut.getTime()).toBeGreaterThan(today.getTime());
  });

  it('onCheckOutChange adjusts current checkIn if checkOut <= checkIn', () => {
    const today = new Date();
    const hero: Hero = { checkIn: new Date(today.getTime() + 86400000), checkOut: today } as Hero;
    Object.defineProperty(component, 'currentHero', { get: () => () => hero });

    component.onCheckOutChange({ value: today } as unknown as MatDatepickerInputEvent<
      Date,
      unknown
    >);
    expect(hero.checkIn.getTime()).toBeLessThan(hero.checkOut.getTime());
  });

  it('saveHero shows alert if hasDateErrors is true', () => {
    spyOn(window, 'alert');
    const hero: Hero = { checkIn: new Date(), checkOut: new Date() } as Hero;
    Object.defineProperty(component, 'currentHero', { get: () => () => hero });
    spyOn(component, 'hasDateErrors').and.returnValue(true);

    component.saveHero();
    expect(window.alert).toHaveBeenCalled();
  });
});
