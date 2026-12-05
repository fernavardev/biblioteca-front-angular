import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { LibroService } from './libro';
import { Libro } from '../models/libro';

describe('LibroService', () => {
  let service: LibroService;
  let httpMock: HttpTestingController;

  const apiUrl = '/api/libros';

  const libro: Libro = {
    id: 1,
    titulo: 'El Hobbit',
    autor: 'J. R. R. Tolkien',
    anioPublicacion: 1937,
    genero: 'Fantasia'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(LibroService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe crear el servicio', () => {
    expect(service).toBeTruthy();
  });

  it('debe obtener todos los libros', () => {
    service.getLibros().subscribe(libros => {
      expect(libros).toEqual([libro]);
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('GET');
    req.flush([libro]);
  });

  it('debe obtener un libro por su id', () => {
    service.getLibroPorId(1).subscribe(resultado => {
      expect(resultado).toEqual(libro);
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('GET');
    req.flush(libro);
  });

  it('debe crear un libro', () => {
    const { id, ...nuevoLibro } = libro;

    service.crearLibro(nuevoLibro).subscribe(resultado => {
      expect(resultado).toEqual(libro);
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(nuevoLibro);
    req.flush(libro);
  });

  it('debe actualizar un libro', () => {
    const actualizado = {
      ...libro,
      titulo: 'El Hobbit - Edicion especial'
    };

    service.actualizarLibro(1, actualizado).subscribe(resultado => {
      expect(resultado).toEqual(actualizado);
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(actualizado);
    req.flush(actualizado);
  });

  it('debe eliminar un libro', () => {
    const respuesta = jasmine.createSpy('respuesta');

    service.eliminarLibro(1).subscribe(respuesta);

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, {
      status: 204,
      statusText: 'No Content'
    });

    expect(respuesta).toHaveBeenCalledTimes(1);
  });

  it('debe propagar un error HTTP al consultar un libro', () => {
    const error = jasmine.createSpy('error');

    service.getLibroPorId(99).subscribe({
      next: () => fail('Se esperaba un error HTTP'),
      error
    });

    const req = httpMock.expectOne(`${apiUrl}/99`);
    req.flush(null, {
      status: 404,
      statusText: 'Not Found'
    });

    expect(error).toHaveBeenCalledTimes(1);
    expect(error.calls.mostRecent().args[0].status).toBe(404);
  });
});

