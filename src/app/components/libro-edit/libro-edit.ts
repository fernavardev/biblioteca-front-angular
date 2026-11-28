import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { LibroService } from '../../services/libro';
import { Libro } from '../../models/libro';

@Component({
  selector: 'app-libro-edit',
  imports: [FormsModule],
  templateUrl: './libro-edit.html',
  styleUrl: './libro-edit.css',
})
export class LibroEdit implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private libroService = inject(LibroService);

  libro = signal<Libro | null>(null);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.libroService.getLibroPorId(id).subscribe({
      next: (datos) => {
        this.libro.set(datos);
      },
      error: (error) => {
        console.error('Error al obtener el libro para editar:', error);
      }
    });
  }

  guardarCambios(formulario: NgForm): void {
    const libroActual = this.libro();

    if (!libroActual || formulario.invalid ||
        !Number.isInteger(libroActual.anioPublicacion)) return;

    this.libroService.actualizarLibro(libroActual.id, libroActual).subscribe({
      next: (libroActualizado) => {
        console.log('Libro actualizado correctamente:', libroActualizado);
        this.router.navigate(['/libros']);
      },
      error: (error) => {
        console.error('Error al actualizar el libro:', error);
      }
    });
  }
}