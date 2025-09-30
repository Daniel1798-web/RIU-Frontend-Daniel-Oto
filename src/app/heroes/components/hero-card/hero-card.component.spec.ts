import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HeroCardComponent } from './hero-card.component';
import { HeroService } from '../../services/heroService/hero.service';
import { SpinnerService } from '../../services/spinerService/spinner-service';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { HeroCardStateService } from './hero-card.service';
import { Hero } from '../../models/hero.model';
import { of } from 'rxjs';
import { Component, signal } from '@angular/core';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';

@Component({
  template: '<app-hero-card [hero]="testHero()"></app-hero-card>',
  standalone: true,
  imports: [HeroCardComponent],
})
class TestWrapperComponent {
  testHero = signal<Hero>({
    id: 1,
    name: 'Spider-Man',
    universe: 'Earth-616',
    image: 'spiderman.png',
    description: 'Friendly hero',
    roomPreference: 'Suite',
    checkIn: new Date('2025-01-01'),
    checkOut: new Date('2025-01-05'),
    branch: 'NYC',
  });
}

describe('HeroCardComponent', () => {
  let wrapperFixture: ComponentFixture<TestWrapperComponent>;
  let component: HeroCardComponent;
  let heroServiceSpy: jasmine.SpyObj<HeroService>;
  let spinnerSpy: jasmine.SpyObj<SpinnerService>;
  let dialogSpy: jasmine.SpyObj<MatDialog>;
  let stateService: HeroCardStateService;

  beforeEach(async () => {
    heroServiceSpy = jasmine.createSpyObj('HeroService', ['deleteHero']);
    spinnerSpy = jasmine.createSpyObj('SpinnerService', ['show', 'hide']);
    dialogSpy = jasmine.createSpyObj('MatDialog', ['open']);

    await TestBed.configureTestingModule({
      imports: [TestWrapperComponent, HeroCardComponent],
      providers: [
        provideRouter([]),
        { provide: HeroService, useValue: heroServiceSpy },
        { provide: SpinnerService, useValue: spinnerSpy },
        { provide: MatDialog, useValue: dialogSpy },
        HeroCardStateService,
      ],
    }).compileComponents();

    wrapperFixture = TestBed.createComponent(TestWrapperComponent);
    stateService = TestBed.inject(HeroCardStateService);

    const heroCardDebugElement = wrapperFixture.debugElement.query(By.directive(HeroCardComponent));
    component = heroCardDebugElement.componentInstance;

    wrapperFixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render hero info correctly', () => {
    expect(component.currentHero.name).toBe('Spider-Man');
    expect(component.currentHero.id).toBe(1);
  });

  it('should call deleteHero when dialog is confirmed', fakeAsync(() => {
    const dialogRefSpy = jasmine.createSpyObj<MatDialogRef<unknown>>('MatDialogRef', [
      'afterClosed',
    ]);
    dialogRefSpy.afterClosed.and.returnValue(of(true));
    dialogSpy.open.and.returnValue(dialogRefSpy);

    component.openDeleteDialog(1);
    tick(2500);

    expect(spinnerSpy.show).toHaveBeenCalled();
    expect(heroServiceSpy.deleteHero).toHaveBeenCalledWith(1);
    expect(spinnerSpy.hide).toHaveBeenCalled();
  }));

  it('should NOT call deleteHero when dialog is cancelled', fakeAsync(() => {
    const dialogRefSpy = jasmine.createSpyObj<MatDialogRef<unknown>>('MatDialogRef', [
      'afterClosed',
    ]);
    dialogRefSpy.afterClosed.and.returnValue(of(false));
    dialogSpy.open.and.returnValue(dialogRefSpy);

    component.openDeleteDialog(1);
    tick();

    expect(heroServiceSpy.deleteHero).not.toHaveBeenCalled();
  }));

  it('should NOT call deleteHero when dialog is closed without response', fakeAsync(() => {
    const dialogRefSpy = jasmine.createSpyObj<MatDialogRef<unknown>>('MatDialogRef', [
      'afterClosed',
    ]);
    dialogRefSpy.afterClosed.and.returnValue(of(undefined));
    dialogSpy.open.and.returnValue(dialogRefSpy);

    component.openDeleteDialog(1);
    tick();

    expect(heroServiceSpy.deleteHero).not.toHaveBeenCalled();
  }));

  it('should unsubscribe on ngOnDestroy', () => {
    spyOn(component['subscriptions'], 'unsubscribe');
    component.ngOnDestroy();
    expect(component['subscriptions'].unsubscribe).toHaveBeenCalled();
  });

  it('should toggle editable and affect DOM', () => {
    stateService.editable.set(true);
    wrapperFixture.detectChanges();
    expect(component.editable()).toBeTrue();

    stateService.editable.set(false);
    wrapperFixture.detectChanges();
    expect(component.editable()).toBeFalse();
  });
});
