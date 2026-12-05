import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { NgForm } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { LibroEdit } from './libro-edit';
import { LibroService } from '../../services/libro';
import { Libro } from '../../models/libro';

describe('LibroEdit', () => {
  let component: LibroEdit;
  let fixture: ComponentFixture<LibroEdit>;
  let service: jasmine.SpyObj<LibroService>;
  let router: jasmine.SpyObj<Router>;

  const libroOriginal: Libro = {
    id: 1,
    titulo: 'El Hobbit',
    autor: 'J. R. R. Tolkien',
    anioPublicacion: 1937,
    genero: 'Fantasia'
  };

  const libroActualizado: Libro = {
    ...libroOriginal,
    titulo: 'El Hobbit - Edicion especial',
    anioPublicacion: 1951
  };

  function obtenerFormulario(): NgForm {
    return fixture.debugElement
      .query(By.directive(NgForm))
      .injector.get(NgForm);
  }

  function obtenerBoton(): HTMLButtonElement {
    return fixture.nativeElement.querySelector(
      'button[type="submit"]'
    );
  }

  async function iniciarComponente(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  async function completarFormulario(libro: Libro): Promise<void> {
    const campos = [
      ['titulo', libro.titulo],
      ['autor', libro.autor],
      ['anioPublicacion', String(libro.anioPublicacion)],
      ['genero', libro.genero]
    ];

    for (const [id, valor] of campos) {
      const input: HTMLInputElement =
        fixture.nativeElement.querySelector(`#${id}`);

      input.value = valor;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }

    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    service = jasmine.createSpyObj<LibroService>(
      'LibroService',
      ['getLibroPorId', 'actualizarLibro']
    );

    router = jasmine.createSpyObj<Router>(
      'Router', ['navigate']
    );

    service.getLibroPorId.and.returnValue(
      of({ ...libroOriginal })
    );

    service.actualizarLibro.and.returnValue(
      of({ ...libroActualizado })
    );

    router.navigate.and.resolveTo(true);

    await TestBed.configureTestingModule({
      imports: [LibroEdit],
      providers: [
        { provide: LibroService, useValue: service },
        { provide: Router, useValue: router },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: '1' })
            }
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LibroEdit);
    component = fixture.componentInstance;
  });

  it('debe crear el componente', async () => {
    await iniciarComponente();

    expect(component).toBeTruthy();
  });

  it('debe recuperar el libro mediante el id de la ruta', async () => {
    await iniciarComponente();

    expect(service.getLibroPorId)
      .toHaveBeenCalledOnceWith(1);

    expect(component.libro()).toEqual(libroOriginal);
  });

  it('debe mostrar los datos del libro en el formulario', async () => {
    await iniciarComponente();

    const campos = [
      ['titulo', libroOriginal.titulo],
      ['autor', libroOriginal.autor],
      ['anioPublicacion', String(libroOriginal.anioPublicacion)],
      ['genero', libroOriginal.genero]
    ];

    for (const [id, valor] of campos) {
      const input: HTMLInputElement =
        fixture.nativeElement.querySelector(`#${id}`);

      expect(input.value).toBe(valor);
    }

    expect(obtenerFormulario().valid).toBeTrue();
    expect(obtenerBoton().disabled).toBeFalse();
  });

  it('debe gestionar un error al recuperar el libro', async () => {
    const error = new Error('Error de consulta');
    const consola = spyOn(console, 'error');

    service.getLibroPorId.and.returnValue(
      throwError(() => error)
    );

    await iniciarComponente();

    expect(consola).toHaveBeenCalledWith(
      'Error al obtener el libro para editar:', error
    );

    expect(component.libro()).toBeNull();

    expect(fixture.nativeElement.querySelector('form'))
      .toBeNull();

    expect(fixture.nativeElement.textContent)
      .toContain('No hay información del libro para editar.');
  });

  it('debe actualizar el modelo al modificar los campos', async () => {
    await iniciarComponente();
    await completarFormulario(libroActualizado);

    expect(component.libro()).toEqual(libroActualizado);
    expect(obtenerFormulario().valid).toBeTrue();
    expect(obtenerBoton().disabled).toBeFalse();
  });

  it('debe actualizar el libro al enviar el formulario', async () => {
    const consola = spyOn(console, 'log');

    await iniciarComponente();
    await completarFormulario(libroActualizado);

    const formulario: HTMLFormElement =
      fixture.nativeElement.querySelector('form');

    formulario.dispatchEvent(
      new Event('submit', {
        bubbles: true,
        cancelable: true
      })
    );

    expect(service.actualizarLibro)
      .toHaveBeenCalledOnceWith(1, libroActualizado);

    expect(consola).toHaveBeenCalledWith(
      'Libro actualizado correctamente:', libroActualizado
    );

    expect(router.navigate)
      .toHaveBeenCalledOnceWith(['/libros']);
  });

  it('debe gestionar un error al actualizar el libro', async () => {
    const error = new Error('Error de actualizacion');
    const consola = spyOn(console, 'error');

    service.actualizarLibro.and.returnValue(
      throwError(() => error)
    );

    await iniciarComponente();
    await completarFormulario(libroActualizado);

    component.guardarCambios(obtenerFormulario());

    expect(service.actualizarLibro)
      .toHaveBeenCalledOnceWith(1, libroActualizado);

    expect(consola).toHaveBeenCalledWith(
      'Error al actualizar el libro:', error
    );

    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('debe impedir la actualizacion si no existe un libro', async () => {
    await iniciarComponente();

    const formulario = obtenerFormulario();

    component.libro.set(null);
    component.guardarCambios(formulario);

    expect(service.actualizarLibro).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('debe impedir la actualizacion si el formulario es invalido', async () => {
    await iniciarComponente();

    await completarFormulario({
      ...libroOriginal,
      titulo: ''
    });

    const formulario = obtenerFormulario();

    expect(formulario.invalid).toBeTrue();
    expect(obtenerBoton().disabled).toBeTrue();

    component.guardarCambios(formulario);

    expect(service.actualizarLibro).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('debe impedir la actualizacion si el anio no es entero', async () => {
    await iniciarComponente();

    await completarFormulario({
      ...libroOriginal,
      anioPublicacion: 1937.5
    });

    const formulario = obtenerFormulario();

    expect(formulario.valid).toBeTrue();
    expect(obtenerBoton().disabled).toBeTrue();

    component.guardarCambios(formulario);

    expect(service.actualizarLibro).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('debe mostrar el mensaje de validacion al ingresar un anio invalido', async () => {
    await iniciarComponente();

    const input: HTMLInputElement =
      fixture.nativeElement.querySelector('#anioPublicacion');

    input.value = '0';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('blur'));

    await fixture.whenStable();
    fixture.detectChanges();

    expect(obtenerFormulario().invalid).toBeTrue();
    expect(obtenerBoton().disabled).toBeTrue();

    const mensajes = Array.from(
      fixture.nativeElement.querySelectorAll('.error-validacion')
    ) as HTMLElement[];

    expect(mensajes.some(mensaje =>
      mensaje.textContent?.includes('mayor que cero')
    )).toBeTrue();
  });
});

