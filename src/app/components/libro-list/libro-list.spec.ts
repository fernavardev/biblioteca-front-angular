import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { LibroList } from './libro-list';
import { LibroService } from '../../services/libro';
import { Libro } from '../../models/libro';

describe('LibroList', () => {
  let component: LibroList;
  let fixture: ComponentFixture<LibroList>;
  let service: jasmine.SpyObj<LibroService>;

  const libros: Libro[] = [
    {
      id: 1,
      titulo: 'El Hobbit',
      autor: 'J. R. R. Tolkien',
      anioPublicacion: 1937,
      genero: 'Fantasia'
    },
    {
      id: 2,
      titulo: '1984',
      autor: 'George Orwell',
      anioPublicacion: 1949,
      genero: 'Distopia'
    }
  ];

  beforeEach(async () => {
    service = jasmine.createSpyObj<LibroService>(
      'LibroService',
      ['getLibros', 'eliminarLibro']
    );

    service.getLibros.and.returnValue(of(libros));
    service.eliminarLibro.and.returnValue(of(void 0));

    await TestBed.configureTestingModule({
      imports: [LibroList],
      providers: [
        provideRouter([]),
        { provide: LibroService, useValue: service }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LibroList);
    component = fixture.componentInstance;
  });

  it('debe crear el componente', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('debe cargar y mostrar los libros', () => {
    fixture.detectChanges();

    expect(service.getLibros).toHaveBeenCalledTimes(1);
    expect(component.libros()).toEqual(libros);

    const elementos = fixture.nativeElement.querySelectorAll('.libro-item');

    expect(elementos.length).toBe(2);
    expect(elementos[0].textContent).toContain('El Hobbit');
    expect(elementos[1].textContent).toContain('1984');
  });

  it('debe mostrar un mensaje cuando no existen libros', () => {
    service.getLibros.and.returnValue(of([]));

    fixture.detectChanges();

    expect(component.libros()).toEqual([]);
    expect(fixture.nativeElement.textContent)
      .toContain('No hay libros para mostrar.');
  });

  it('debe gestionar un error al obtener los libros', () => {
    const error = new Error('Error de consulta');
    const consola = spyOn(console, 'error');

    service.getLibros.and.returnValue(
      throwError(() => error)
    );

    fixture.detectChanges();

    expect(component.libros()).toEqual([]);
    expect(consola).toHaveBeenCalledWith(
      'Error al obtener los libros:', error
    );
  });

  it('debe cancelar la eliminacion de un libro', () => {
    spyOn(window, 'confirm').and.returnValue(false);

    fixture.detectChanges();
    component.eliminarLibro(1);

    expect(service.eliminarLibro).not.toHaveBeenCalled();
    expect(component.libros()).toEqual(libros);
  });

  it('debe eliminar un libro y actualizar el listado', () => {
    spyOn(window, 'confirm').and.returnValue(true);
    spyOn(console, 'log');

    fixture.detectChanges();
    component.eliminarLibro(1);
    fixture.detectChanges();

    expect(service.eliminarLibro).toHaveBeenCalledWith(1);
    expect(component.libros()).toEqual([libros[1]]);

    const elementos = fixture.nativeElement.querySelectorAll('.libro-item');

    expect(elementos.length).toBe(1);
    expect(elementos[0].textContent).toContain('1984');
  });

  it('debe gestionar un error al eliminar un libro', () => {
    const error = new Error('Error de eliminacion');
    const consola = spyOn(console, 'error');

    spyOn(window, 'confirm').and.returnValue(true);

    service.eliminarLibro.and.returnValue(
      throwError(() => error)
    );

    fixture.detectChanges();
    component.eliminarLibro(1);

    expect(service.eliminarLibro).toHaveBeenCalledWith(1);
    expect(component.libros()).toEqual(libros);
    expect(consola).toHaveBeenCalledWith(
      'Error al eliminar el libro:', error
    );
  });

  it('debe eliminar un libro al presionar el boton eliminar', () => {
    const confirmacion = spyOn(window, 'confirm').and.returnValue(true);
    spyOn(console, 'log');

    fixture.detectChanges();

    const boton: HTMLButtonElement =
      fixture.nativeElement.querySelector('.libro-item button');

    expect(boton).not.toBeNull();

    boton.click();
    fixture.detectChanges();

    expect(confirmacion).toHaveBeenCalledTimes(1);

    expect(service.eliminarLibro)
      .toHaveBeenCalledOnceWith(1);

    expect(component.libros()).toEqual([libros[1]]);

    const elementos =
      fixture.nativeElement.querySelectorAll('.libro-item');

    expect(elementos.length).toBe(1);
    expect(elementos[0].textContent).toContain('1984');
  });
});

