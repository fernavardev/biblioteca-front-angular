import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  ActivatedRoute,
  convertToParamMap,
  provideRouter
} from '@angular/router';
import { of, throwError } from 'rxjs';
import { LibroDetail } from './libro-detail';
import { LibroService } from '../../services/libro';
import { Libro } from '../../models/libro';

describe('LibroDetail', () => {
  let component: LibroDetail;
  let fixture: ComponentFixture<LibroDetail>;
  let service: jasmine.SpyObj<LibroService>;

  const libro: Libro = {
    id: 1,
    titulo: 'El Hobbit',
    autor: 'J. R. R. Tolkien',
    anioPublicacion: 1937,
    genero: 'Fantasia'
  };

  beforeEach(async () => {
    service = jasmine.createSpyObj<LibroService>(
      'LibroService',
      ['getLibroPorId']
    );

    service.getLibroPorId.and.returnValue(of(libro));

    await TestBed.configureTestingModule({
      imports: [LibroDetail],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: '1' })
            }
          }
        },
        { provide: LibroService, useValue: service }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LibroDetail);
    component = fixture.componentInstance;
  });

  it('debe crear el componente', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('debe obtener el libro utilizando el id de la ruta', () => {
    fixture.detectChanges();

    expect(service.getLibroPorId).toHaveBeenCalledOnceWith(1);
    expect(component.libro()).toEqual(libro);
  });

  it('debe mostrar los datos del libro', () => {
    fixture.detectChanges();

    const detalle = fixture.nativeElement.querySelector('.detalle-libro');

    expect(detalle).not.toBeNull();
    expect(detalle.textContent).toContain(libro.titulo);
    expect(detalle.textContent).toContain(libro.autor);
    expect(detalle.textContent).toContain('1937');
    expect(detalle.textContent).toContain(libro.genero);

    const acciones = fixture.nativeElement.querySelector('.detalle-acciones');

    expect(acciones.textContent).toContain('Editar libro');
    expect(acciones.textContent).toContain('Volver al listado');
  });

  it('debe gestionar un error al obtener el libro', () => {
    const error = new Error('Libro no encontrado');
    const consola = spyOn(console, 'error');

    service.getLibroPorId.and.returnValue(
      throwError(() => error)
    );

    fixture.detectChanges();

    expect(service.getLibroPorId).toHaveBeenCalledWith(1);
    expect(component.libro()).toBeNull();
    expect(consola).toHaveBeenCalledWith(
      'Error al obtener el libro:', error
    );

    expect(fixture.nativeElement.textContent)
      .toContain('No hay información del libro para mostrar.');

    expect(fixture.nativeElement.querySelector('.detalle-libro'))
      .toBeNull();
  });
});
