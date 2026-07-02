import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { ApiService } from '../core/api.service';
import { Workstation } from '../core/models';

@Component({
  selector: 'app-workstations',
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule, MatSnackBarModule, MatTableModule],
  template: `
    <section class="page">
      <div class="page-header">
        <div>
          <h1>Stanowiska</h1>
          <p>Slownik stanowisk roboczych z nazwa skrocona i nazwa komputera.</p>
        </div>
      </div>

      <div class="panel module-note">
        <p class="module-note-title"><mat-icon>info</mat-icon> Zakres modułu</p>
        <div class="description-grid">
          <div class="description-item"><strong>Słownik stanowisk</strong><span>Utrzymuj jedną listę stanowisk używanych na różnych liniach montażowych.</span></div>
          <div class="description-item"><strong>Nazwa komputera</strong><span>Przechowuj identyfikator PC przypisany do stanowiska roboczego.</span></div>
          <div class="description-item"><strong>Wielokrotne użycie</strong><span>Jedno stanowisko może występować w wielu konfiguracjach linii.</span></div>
        </div>
      </div>

      <form class="panel form-grid" [formGroup]="form" (ngSubmit)="save()">
        <mat-form-field appearance="outline">
          <mat-label>Skrot</mat-label>
          <input matInput formControlName="shortName" placeholder="ST-01">
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Nazwa</mat-label>
          <input matInput formControlName="name" placeholder="Montaz ramy">
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>PC</mat-label>
          <input matInput formControlName="pcName" placeholder="PC-RAMA-01">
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
        <table mat-table [dataSource]="workstations">
          <ng-container matColumnDef="shortName">
            <th mat-header-cell *matHeaderCellDef>Skrot</th>
            <td mat-cell *matCellDef="let workstation"><strong>{{ workstation.shortName }}</strong></td>
          </ng-container>

          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Nazwa</th>
            <td mat-cell *matCellDef="let workstation">{{ workstation.name }}</td>
          </ng-container>

          <ng-container matColumnDef="pcName">
            <th mat-header-cell *matHeaderCellDef>PC</th>
            <td mat-cell *matCellDef="let workstation">{{ workstation.pcName }}</td>
          </ng-container>

          <ng-container matColumnDef="lines">
            <th mat-header-cell *matHeaderCellDef>Linie</th>
            <td mat-cell *matCellDef="let workstation">{{ workstation._count?.assemblyLines || 0 }}</td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Akcje</th>
            <td mat-cell *matCellDef="let workstation">
              <button mat-icon-button type="button" (click)="edit(workstation)" aria-label="Edytuj"><mat-icon>edit</mat-icon></button>
              <button mat-icon-button class="danger-button" type="button" (click)="remove(workstation)" aria-label="Usun"><mat-icon>delete</mat-icon></button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns"></tr>
        </table>
      </div>
    </section>
  `,
})
export class WorkstationsComponent implements OnInit {
  workstations: Workstation[] = [];
  columns = ['shortName', 'name', 'pcName', 'lines', 'actions'];
  editingId: string | null = null;
  private readonly fb = inject(FormBuilder);
  readonly form = this.fb.nonNullable.group({
    shortName: ['', [Validators.required, Validators.minLength(2)]],
    name: ['', [Validators.required, Validators.minLength(2)]],
    pcName: ['', [Validators.required, Validators.minLength(2)]],
  });

  constructor(
    private readonly api: ApiService,
    private readonly snackBar: MatSnackBar,
  ) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.api.workstations().subscribe((workstations) => (this.workstations = workstations));
  }

  save() {
    const payload = this.form.getRawValue();
    const request = this.editingId ? this.api.updateWorkstation(this.editingId, payload) : this.api.createWorkstation(payload);
    request.subscribe({
      next: () => {
        this.cancel();
        this.load();
      },
      error: () => this.snackBar.open('Nie udalo sie zapisac stanowiska.', 'OK', { duration: 3000 }),
    });
  }

  edit(workstation: Workstation) {
    this.editingId = workstation.id;
    this.form.setValue({ shortName: workstation.shortName, name: workstation.name, pcName: workstation.pcName });
  }

  cancel() {
    this.editingId = null;
    this.form.reset({ shortName: '', name: '', pcName: '' });
  }

  remove(workstation: Workstation) {
    if (!confirm(`Usunac stanowisko ${workstation.shortName}?`)) {
      return;
    }

    this.api.deleteWorkstation(workstation.id).subscribe({
      next: () => this.load(),
      error: () => this.snackBar.open('Nie udalo sie usunac stanowiska.', 'OK', { duration: 3000 }),
    });
  }
}

