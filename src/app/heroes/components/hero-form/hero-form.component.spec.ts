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
    const dialogRefSpy = jasmine.createSpyObj<MatDialogRef<unknown>>('MatDialogRef', [
      'afterClosed',
    ]);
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
    const dialogRefSpy = jasmine.createSpyObj<MatDialogRef<unknown>>('MatDialogRef', [
      'afterClosed',
    ]);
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

  it('should cancel hero creation if dialog result is false', fakeAsync(() => {
    const dialogRefSpy = jasmine.createSpyObj<MatDialogRef<unknown>>('MatDialogRef', [
      'afterClosed',
    ]);
    dialogRefSpy.afterClosed.and.returnValue(of(false));
    dialogSpy.open.and.returnValue(dialogRefSpy);

    component.cancelCreate();
    tick();

    expect(routerSpy.navigate).not.toHaveBeenCalled();
  }));

  it('should handle onImageSelected with file', () => {
    const file = new File(['dummy'], 'hero.png', { type: 'image/png' });
    const event = {
      target: {
        files: [file],
      },
    } as unknown as Event;

    const mockFileReader = jasmine.createSpyObj('FileReader', ['readAsDataURL']);

    spyOn(window, 'FileReader').and.returnValue(mockFileReader);

    component.onImageSelected(event);

    mockFileReader.result = 'data:image/png;base64,dummy';
    if (mockFileReader.onload) {
      mockFileReader.onload({ target: mockFileReader } as ProgressEvent<FileReader>);
    }

    expect(component.newHero.image).toBe('data:image/png;base64,dummy');
  });

  it('should handle onImageSelected with no file', () => {
    const event = { target: { files: [] } } as unknown as Event;
    component.onImageSelected(event);
    expect(component.newHero.image).toBe('assets/superHeroesImg/UnsungHero.jpg');
  });

  it('getStayDuration returns 0 when dates are missing', () => {
    component.newHero.checkIn = null as unknown as Date;
    component.newHero.checkOut = null as unknown as Date;
    expect(component.getStayDuration()).toBe(0);
  });

  it('getStayDuration returns 0 when dates are iguales', () => {
    const date = new Date();
    component.newHero.checkIn = date;
    component.newHero.checkOut = date;
    expect(component.getStayDuration()).toBe(0);
  });

  it('hasDateErrors returns true when checkOut <= checkIn', () => {
    component.newHero.checkIn = new Date('2025-01-05');
    component.newHero.checkOut = new Date('2025-01-05');
    expect(component.hasDateErrors()).toBeTrue();
  });

  it('getRoomIcon returns correct icon for Standard', () => {
    expect(component.getRoomIcon('Standard')).toBe('hotel');
  });

  it('getRoomIcon returns correct icon for Deluxe', () => {
    expect(component.getRoomIcon('Deluxe')).toBe('star');
  });

  it('getRoomIcon returns correct icon for Suite', () => {
    expect(component.getRoomIcon('Suite')).toBe('king_bed');
  });

  it('getRoomIcon returns default icon for unknown option', () => {
    expect(component.getRoomIcon('Single')).toBe('bed');
  });

  it('cancelCreate navigates when dialog result is true', fakeAsync(() => {
    const dialogRefSpy = jasmine.createSpyObj<MatDialogRef<unknown>>('MatDialogRef', [
      'afterClosed',
    ]);
    dialogRefSpy.afterClosed.and.returnValue(of(true));
    dialogSpy.open.and.returnValue(dialogRefSpy);

    component.cancelCreate();
    tick();

    expect(routerSpy.navigate).toHaveBeenCalledWith(['/heroes']);
  }));

  it('hasDateErrors returns false when checkIn < checkOut', () => {
    component.newHero.checkIn = new Date('2025-01-01');
    component.newHero.checkOut = new Date('2025-01-05');
    expect(component.hasDateErrors()).toBeFalse();
  });
});
