import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { ApiService } from '../core/api.service';
import { Product } from '../core/models';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule, MatSnackBarModule, MatTableModule],
  template: `
    <section class="page">
      <div class="page-header">
        <div>
          <h1>Produkty</h1>
          <p>Lista produktow, do ktorych przypisywane sa linie montazowe.</p>
        </div>
      </div>

      <div class="panel module-note">
        <p class="module-note-title"><mat-icon>info</mat-icon> Zakres modułu</p>
        <div class="description-grid">
          <div class="description-item"><strong>Dodawanie produktu</strong><span>Utwórz produkt, dla którego później będą zakładane linie montażowe.</span></div>
          <div class="description-item"><strong>Edycja nazwy</strong><span>Popraw nazwę produktu bez utraty powiązanych linii.</span></div>
          <div class="description-item"><strong>Usuwanie</strong><span>Usuń produkt razem z zależnymi liniami, gdy nie jest już potrzebny.</span></div>
        </div>
      </div>

      <form class="panel form-grid" [formGroup]="form" (ngSubmit)="save()">
        <mat-form-field appearance="outline">
          <mat-label>Nazwa produktu</mat-label>
          <input matInput formControlName="name" placeholder="8DAB">
        </mat-form-field>
        <div class="form-actions">
          <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">
            <mat-icon>{{ editingId ? 'save' : 'add' }}</mat-icon>
            {{ editingId ? 'Zapisz' : 'Dodaj' }}
          </button>
          @if (editingId) {
            <button mat-button type="button" (click)="cancel()">Anuluj</button>
          }
        </div>
      </form>

      <div class="panel table-wrap">
        <table mat-table [dataSource]="products">
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Nazwa</th>
            <td mat-cell *matCellDef="let product">{{ product.name }}</td>
          </ng-container>

          <ng-container matColumnDef="lines">
            <th mat-header-cell *matHeaderCellDef>Linie</th>
            <td mat-cell *matCellDef="let product">{{ product._count?.assemblyLines || 0 }}</td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Akcje</th>
            <td mat-cell *matCellDef="let product">
              <button mat-icon-button type="button" (click)="edit(product)" aria-label="Edytuj">
                <mat-icon>edit</mat-icon>
              </button>
              <button mat-icon-button class="danger-button" type="button" (click)="remove(product)" aria-label="Usun">
                <mat-icon>delete</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns"></tr>
        </table>
      </div>
    </section>
  `,
})
export class ProductsComponent implements OnInit {
  products: Product[] = [];
  columns = ['name', 'lines', 'actions'];
  editingId: string | null = null;
  private readonly fb = inject(FormBuilder);
  readonly form = this.fb.nonNullable.group({ name: ['', [Validators.required, Validators.minLength(2)]] });

  constructor(
    private readonly api: ApiService,
    private readonly snackBar: MatSnackBar,
  ) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.api.products().subscribe((products) => (this.products = products));
  }

  save() {
    const payload = this.form.getRawValue();
    const request = this.editingId ? this.api.updateProduct(this.editingId, payload) : this.api.createProduct(payload);
    request.subscribe({
      next: () => {
        this.cancel();
        this.load();
      },
      error: () => this.snackBar.open('Nie udalo sie zapisac produktu.', 'OK', { duration: 3000 }),
    });
  }

  edit(product: Product) {
    this.editingId = product.id;
    this.form.setValue({ name: product.name });
  }

  cancel() {
    this.editingId = null;
    this.form.reset({ name: '' });
  }

  remove(product: Product) {
    if (!confirm(`Usunac produkt ${product.name}?`)) {
      return;
    }

    this.api.deleteProduct(product.id).subscribe({
      next: () => this.load(),
      error: () => this.snackBar.open('Nie udalo sie usunac produktu.', 'OK', { duration: 3000 }),
    });
  }
}

