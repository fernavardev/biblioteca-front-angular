import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { LibroCreate } from './libro-create';
import { LibroService } from '../../services/libro';
import { Libro } from '../../models/libro';

describe('LibroCreate', () => {
  let component: LibroCreate;
  let fixture: ComponentFixture<LibroCreate>;
  let service: jasmine.SpyObj<LibroService>;
  let router: jasmine.SpyObj<Router>;

  const nuevoLibro: Omit<Libro, 'id'> = {
    titulo: 'El Hobbit',
    autor: 'J. R. R. Tolkien',
    anioPublicacion: 1937,
    genero: 'Fantasia'
  };

  const libroCreado: Libro = {
    id: 1,
    ...nuevoLibro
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

  async function completarFormulario(anio = 1937): Promise<void> {
    const campos = [
      ['titulo', nuevoLibro.titulo],
      ['autor', nuevoLibro.autor],
      ['anioPublicacion', String(anio)],
      ['genero', nuevoLibro.genero]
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
      'LibroService', ['crearLibro']
    );

    router = jasmine.createSpyObj<Router>(
      'Router', ['navigate']
    );

    service.crearLibro.and.returnValue(of(libroCreado));
    router.navigate.and.resolveTo(true);

    await TestBed.configureTestingModule({
      imports: [LibroCreate],
      providers: [
        { provide: LibroService, useValue: service },
        { provide: Router, useValue: router }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LibroCreate);
    component = fixture.componentInstance;

    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('debe crear el componente', () => {
    expect(component).toBeTruthy();
  });

  it('debe inicializar el formulario con valores vacios', () => {
    expect(component.nuevoLibro).toEqual({
      titulo: '',
      autor: '',
      anioPublicacion: 0,
      genero: ''
    });
  });

  it('debe mostrar los cuatro campos obligatorios', () => {
    const campos = fixture.nativeElement.querySelectorAll(
      'input[required]'
    );

    expect(campos.length).toBe(4);

    for (const id of [
      'titulo', 'autor', 'anioPublicacion', 'genero'
    ]) {
      expect(fixture.nativeElement.querySelector(`#${id}`))
        .not.toBeNull();
    }
  });

  it('debe actualizar el modelo al ingresar datos', async () => {
    await completarFormulario();

    expect(component.nuevoLibro).toEqual(nuevoLibro);
    expect(obtenerFormulario().valid).toBeTrue();
    expect(obtenerBoton().disabled).toBeFalse();
  });

  it('debe registrar un libro correctamente', async () => {
    const consola = spyOn(console, 'log');

    await completarFormulario();

    component.guardarLibro(obtenerFormulario());

    expect(service.crearLibro)
      .toHaveBeenCalledOnceWith(nuevoLibro);

    expect(consola).toHaveBeenCalledWith(
      'Libro registrado correctamente:', libroCreado
    );

    expect(router.navigate)
      .toHaveBeenCalledOnceWith(['/libros']);
  });

  it('debe gestionar un error al registrar el libro', async () => {
    const error = new Error('Error de registro');
    const consola = spyOn(console, 'error');

    service.crearLibro.and.returnValue(
      throwError(() => error)
    );

    await completarFormulario();

    component.guardarLibro(obtenerFormulario());

    expect(service.crearLibro)
      .toHaveBeenCalledOnceWith(nuevoLibro);

    expect(consola).toHaveBeenCalledWith(
      'Error al registrar el libro:', error
    );

    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('debe ejecutar el registro al enviar el formulario', async () => {
    spyOn(console, 'log');

    await completarFormulario();

    const formulario: HTMLFormElement =
      fixture.nativeElement.querySelector('form');

    formulario.dispatchEvent(
      new Event('submit', {
        bubbles: true,
        cancelable: true
      })
    );

    expect(service.crearLibro)
      .toHaveBeenCalledOnceWith(nuevoLibro);
  });

  it('debe impedir el registro si el formulario es invalido', () => {
    const formulario = obtenerFormulario();

    expect(formulario.invalid).toBeTrue();
    expect(obtenerBoton().disabled).toBeTrue();

    component.guardarLibro(formulario);

    expect(service.crearLibro).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('debe impedir el registro si el anio no es entero', async () => {
    await completarFormulario(1937.5);

    const formulario = obtenerFormulario();

    expect(formulario.valid).toBeTrue();
    expect(obtenerBoton().disabled).toBeTrue();

    component.guardarLibro(formulario);

    expect(service.crearLibro).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('debe mostrar el mensaje de validacion al ingresar un anio invalido', async () => {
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

