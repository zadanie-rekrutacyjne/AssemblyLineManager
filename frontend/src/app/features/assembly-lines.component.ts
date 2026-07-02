import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { ApiService } from '../core/api.service';
import { AssemblyLine, Product } from '../core/models';

@Component({
  selector: 'app-assembly-lines',
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatCheckboxModule, MatFormFieldModule, MatIconModule, MatInputModule, MatSelectModule, MatSnackBarModule, MatTableModule],
  template: `
    <section class="page">
      <div class="page-header">
        <div>
          <h1>Linie montazowe</h1>
          <p>Tworzenie linii, filtrowanie po produkcie i status aktywnosci.</p>
        </div>
        <mat-form-field appearance="outline">
          <mat-label>Filtr produktu</mat-label>
          <mat-select [value]="filterProductId" (valueChange)="filterProductId = $event; loadLines()">
            <mat-option value="">Wszystkie</mat-option>
            @for (product of products; track product.id) {
              <mat-option [value]="product.id">{{ product.name }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
      </div>

      <div class="panel module-note">
        <p class="module-note-title"><mat-icon>info</mat-icon> Zakres modułu</p>
        <div class="description-grid">
          <div class="description-item"><strong>Filtrowanie po produkcie</strong><span>Zawęź listę linii do wybranego produktu i szybciej znajdź właściwą konfigurację.</span></div>
          <div class="description-item"><strong>Status aktywności</strong><span>Oznacz linie dostępne do pracy oraz te chwilowo wyłączone z użycia.</span></div>
          <div class="description-item"><strong>Powiązanie z produktem</strong><span>Każda linia należy do konkretnego produktu, co porządkuje strukturę produkcji.</span></div>
        </div>
      </div>

      <form class="panel form-grid" [formGroup]="form" (ngSubmit)="save()">
        <mat-form-field appearance="outline">
          <mat-label>Nazwa linii</mat-label>
          <input matInput formControlName="name" placeholder="Linia 1">
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Produkt</mat-label>
          <mat-select formControlName="productId">
            @for (product of products; track product.id) {
              <mat-option [value]="product.id">{{ product.name }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
        <mat-checkbox formControlName="active">Aktywna</mat-checkbox>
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
        <table mat-table [dataSource]="lines">
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Nazwa</th>
            <td mat-cell *matCellDef="let line">{{ line.name }}</td>
          </ng-container>

          <ng-container matColumnDef="product">
            <th mat-header-cell *matHeaderCellDef>Produkt</th>
            <td mat-cell *matCellDef="let line">{{ line.product?.name }}</td>
          </ng-container>

          <ng-container matColumnDef="active">
            <th mat-header-cell *matHeaderCellDef>Status</th>
            <td mat-cell *matCellDef="let line">
              <span class="status-chip" [class.off]="!line.active">{{ line.active ? 'Aktywna' : 'Nieaktywna' }}</span>
            </td>
          </ng-container>

          <ng-container matColumnDef="workstations">
            <th mat-header-cell *matHeaderCellDef>Stanowiska</th>
            <td mat-cell *matCellDef="let line">{{ line._count?.workstations || 0 }}</td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Akcje</th>
            <td mat-cell *matCellDef="let line">
              <button mat-icon-button type="button" (click)="edit(line)" aria-label="Edytuj"><mat-icon>edit</mat-icon></button>
              <button mat-icon-button class="danger-button" type="button" (click)="remove(line)" aria-label="Usun"><mat-icon>delete</mat-icon></button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns"></tr>
        </table>
      </div>
    </section>
  `,
})
export class AssemblyLinesComponent implements OnInit {
  products: Product[] = [];
  lines: AssemblyLine[] = [];
  columns = ['name', 'product', 'active', 'workstations', 'actions'];
  editingId: string | null = null;
  filterProductId = '';
  private readonly fb = inject(FormBuilder);
  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    productId: ['', Validators.required],
    active: [true],
  });

  constructor(
    private readonly api: ApiService,
    private readonly snackBar: MatSnackBar,
  ) {}

  ngOnInit() {
    this.api.products().subscribe((products) => {
      this.products = products;
      if (products[0] && !this.form.controls.productId.value) {
        this.form.controls.productId.setValue(products[0].id);
      }
    });
    this.loadLines();
  }

  loadLines() {
    this.api.assemblyLines(this.filterProductId || undefined).subscribe((lines) => (this.lines = lines));
  }

  save() {
    const payload = this.form.getRawValue();
    const request = this.editingId ? this.api.updateAssemblyLine(this.editingId, payload) : this.api.createAssemblyLine(payload);
    request.subscribe({
      next: () => {
        this.cancel();
        this.loadLines();
      },
      error: () => this.snackBar.open('Nie udalo sie zapisac linii.', 'OK', { duration: 3000 }),
    });
  }

  edit(line: AssemblyLine) {
    this.editingId = line.id;
    this.form.setValue({ name: line.name, productId: line.productId, active: line.active });
  }

  cancel() {
    this.editingId = null;
    this.form.reset({ name: '', productId: this.products[0]?.id || '', active: true });
  }

  remove(line: AssemblyLine) {
    if (!confirm(`Usunac linie ${line.name}?`)) {
      return;
    }

    this.api.deleteAssemblyLine(line.id).subscribe({
      next: () => this.loadLines(),
      error: () => this.snackBar.open('Nie udalo sie usunac linii.', 'OK', { duration: 3000 }),
    });
  }
}

