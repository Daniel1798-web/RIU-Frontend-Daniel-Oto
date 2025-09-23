import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';

import { HeroCardComponent } from './hero-card.component';
import { HeroService } from '../../services/heroService/hero.service';
import { HeroCardStateService } from './hero-card.service';
import { SpinnerService } from '../../services/spinerService/spinner-service';
import { Hero } from '../../models/hero.model';

const heroMock: Hero = {
  id: 1,
  name: 'Iron Man',
  universe: 'Marvel',
  image: 'ironman.png',
  roomPreference: 'Suite',
  checkIn: new Date(),
  checkOut: new Date(),
  branch: 'RIU NY',
  description: 'Genius billionaire philanthropist',
};

describe('HeroCardComponent', () => {
  let component: HeroCardComponent;
  let fixture: ComponentFixture<HeroCardComponent>;
  let heroServiceSpy: jasmine.SpyObj<HeroService>;
  let spinnerServiceSpy: jasmine.SpyObj<SpinnerService>;
  let matDialogSpy: jasmine.SpyObj<MatDialog>;

  beforeEach(async () => {
    heroServiceSpy = jasmine.createSpyObj('HeroService', ['deleteHero']);
    spinnerServiceSpy = jasmine.createSpyObj('SpinnerService', ['show', 'hide']);
    matDialogSpy = jasmine.createSpyObj('MatDialog', ['open']);

    await TestBed.configureTestingModule({
      imports: [HeroCardComponent, RouterTestingModule],
      providers: [
        { provide: HeroService, useValue: heroServiceSpy },
        { provide: HeroCardStateService, useValue: { editable: () => true } },
        { provide: SpinnerService, useValue: spinnerServiceSpy },
        { provide: MatDialog, useValue: matDialogSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HeroCardComponent);
    component = fixture.componentInstance;
    component.hero = heroMock;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call deleteHero when dialog is confirmed', fakeAsync(() => {
    matDialogSpy.open.and.returnValue({
      afterClosed: () => of(true),
    } as any);

    component.openDeleteDialog(heroMock.id);

    expect(spinnerServiceSpy.show).toHaveBeenCalled();

    tick(2500);

    expect(heroServiceSpy.deleteHero).toHaveBeenCalledWith(heroMock.id);
    expect(spinnerServiceSpy.hide).toHaveBeenCalled();
  }));

  it('should NOT call deleteHero when dialog is cancelled', () => {
    matDialogSpy.open.and.returnValue({
      afterClosed: () => of(false),
    } as any);

    component.openDeleteDialog(heroMock.id);

    expect(heroServiceSpy.deleteHero).not.toHaveBeenCalled();
    expect(spinnerServiceSpy.show).not.toHaveBeenCalled();
  });
});
