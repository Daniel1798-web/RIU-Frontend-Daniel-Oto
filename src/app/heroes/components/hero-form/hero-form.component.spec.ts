import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HeroFormComponent } from './hero-form.component';
import { HeroService } from '../../services/heroService/hero.service';
import { SpinnerService } from '../../services/spinerService/spinner-service';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { of } from 'rxjs';

describe('HeroFormComponent', () => {
  let component: HeroFormComponent;
  let fixture: ComponentFixture<HeroFormComponent>;
  let heroServiceSpy: jasmine.SpyObj<HeroService>;
  let spinnerSpy: jasmine.SpyObj<SpinnerService>;
  let dialogSpy: jasmine.SpyObj<MatDialog>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    heroServiceSpy = jasmine.createSpyObj('HeroService', ['addHero']);
    spinnerSpy = jasmine.createSpyObj('SpinnerService', ['show', 'hide']);
    dialogSpy = jasmine.createSpyObj('MatDialog', ['open']);
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [HeroFormComponent],
      providers: [
        { provide: HeroService, useValue: heroServiceSpy },
        { provide: SpinnerService, useValue: spinnerSpy },
        { provide: MatDialog, useValue: dialogSpy },
        { provide: Router, useValue: routerSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HeroFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    component.ngOnDestroy();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should open confirm dialog and add hero on saveHero', fakeAsync(() => {
    const dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['afterClosed']);
    dialogRefSpy.afterClosed.and.returnValue(of(true));
    dialogSpy.open.and.returnValue(dialogRefSpy);

    component.saveHero();
    tick(2500);

    expect(dialogSpy.open).toHaveBeenCalled();
    expect(spinnerSpy.show).toHaveBeenCalled();
    expect(heroServiceSpy.addHero).toHaveBeenCalledWith(component.newHero);
    expect(spinnerSpy.hide).toHaveBeenCalled();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/heroes']);
  }));

  it('should not add hero if dialog result is false', fakeAsync(() => {
    const dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['afterClosed']);
    dialogRefSpy.afterClosed.and.returnValue(of(false));
    dialogSpy.open.and.returnValue(dialogRefSpy);

    component.saveHero();
    tick(2500);

    expect(heroServiceSpy.addHero).not.toHaveBeenCalled();
    expect(routerSpy.navigate).not.toHaveBeenCalled();
  }));

  it('should calculate stay duration correctly', () => {
    component.newHero.checkIn = new Date('2025-01-01');
    component.newHero.checkOut = new Date('2025-01-05');
    expect(component.getStayDuration()).toBe(4);
  });

  it('should detect date errors correctly', () => {
    component.newHero.checkIn = new Date('2025-01-05');
    component.newHero.checkOut = new Date('2025-01-01');
    expect(component.hasDateErrors()).toBeTrue();
  });
});
