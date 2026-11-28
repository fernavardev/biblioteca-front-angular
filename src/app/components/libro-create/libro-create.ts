import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { LibroService } from '../../services/libro';
import { Libro } from '../../models/libro';
import { FormsModule, NgForm } from '@angular/forms';

@Component({
  selector: 'app-libro-create',
  imports: [FormsModule],
  templateUrl: './libro-create.html',
  styleUrl: './libro-create.css',
})
export class LibroCreate {
  private libroService = inject(LibroService);
  private router = inject(Router);

  nuevoLibro: Omit<Libro, 'id'> = {
    titulo: '',
    autor: '',
    anioPublicacion: 0,
    genero: ''
  };

  guardarLibro(formulario: NgForm): void {
    if (formulario.invalid ||
        !Number.isInteger(this.nuevoLibro.anioPublicacion)) return;

    this.libroService.crearLibro(this.nuevoLibro).subscribe({
      next: (libroCreado) => {
        console.log('Libro registrado correctamente:', libroCreado);
        this.router.navigate(['/libros']);
      },
      error: (error) => {
        console.error('Error al registrar el libro:', error);
      }
    });
  }
}