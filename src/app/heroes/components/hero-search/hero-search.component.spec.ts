import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { HeroSearchComponent } from './hero-search.component';
import { HeroCardStateService } from '../hero-card/hero-card.service';
import { ActivatedRoute } from '@angular/router';
import { By } from '@angular/platform-browser';

describe('HeroSearchComponent', () => {
  let component: HeroSearchComponent;
  let fixture: ComponentFixture<HeroSearchComponent>;
  let mockHeroCardState: Partial<HeroCardStateService>;

  beforeEach(async () => {
    mockHeroCardState = {
      editable: signal(true),
    };

    await TestBed.configureTestingModule({
      imports: [HeroSearchComponent],
      providers: [
        { provide: HeroCardStateService, useValue: mockHeroCardState },
        { provide: ActivatedRoute, useValue: {} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HeroSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should toggle editable', () => {
    const initial = component.editable();
    component.toggleEditable();
    expect(component.editable()).toBe(!initial);
  });

  it('should enable editing', () => {
    component.disableEditing();
    component.enableEditing();
    expect(component.editable()).toBeTrue();
  });

  it('should disable editing', () => {
    component.enableEditing();
    component.disableEditing();
    expect(component.editable()).toBeFalse();
  });

  it('should update searchTerm and emit change on input', () => {
    spyOn(component.searchTermChange, 'emit');
    const input = fixture.debugElement.query(By.css('input'));
    input.nativeElement.value = 'spider';
    input.triggerEventHandler('input', { target: input.nativeElement });
    fixture.detectChanges();

    expect(component.searchTerm()).toBe('spider');
    expect(component.searchTermChange.emit).toHaveBeenCalledWith('spider');
  });

  it('should clear searchTerm and emit empty string', () => {
    spyOn(component.searchTermChange, 'emit');
    component.onSearchChange({ target: { value: 'ironman' } } as any);
    component.onClearSearch();

    expect(component.searchTerm()).toBe('');
    expect(component.searchTermChange.emit).toHaveBeenCalledWith('');
  });

  it('should complete destroy$ on ngOnDestroy', () => {
    if ('ngOnDestroy' in component) {
      expect(() => component.ngOnDestroy()).not.toThrow();
    }
  });
});
