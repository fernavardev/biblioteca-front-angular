import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LibroEdit } from './libro-edit';

describe('LibroEdit', () => {
  let component: LibroEdit;
  let fixture: ComponentFixture<LibroEdit>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LibroEdit], providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(LibroEdit);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
