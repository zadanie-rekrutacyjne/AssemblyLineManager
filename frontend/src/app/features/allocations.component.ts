import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../core/api.service';
import { Allocation, AssemblyLine, Product, Workstation } from '../core/models';

@Component({
  selector: 'app-allocations',
  standalone: true,
  imports: [FormsModule, DragDropModule, MatButtonModule, MatFormFieldModule, MatIconModule, MatSelectModule, MatSnackBarModule],
  template: `
    <section class="page">
      <div class="page-header">
        <div>
          <h1>Przypisania</h1>
          <p>Wybierz produkt i linie, dodawaj stanowiska oraz ustawiaj ich kolejnosc.</p>
        </div>
      </div>

      <div class="panel module-note">
        <p class="module-note-title"><mat-icon>info</mat-icon> Zakres modułu</p>
        <div class="description-grid">
          <div class="description-item"><strong>Wybór kontekstu</strong><span>Najpierw wybierz produkt i linię, dla której chcesz ustawić stanowiska.</span></div>
          <div class="description-item"><strong>Kolejność pracy</strong><span>Pozycja na liście jest zapisywana w bazie i decyduje o kolejności stanowisk.</span></div>
          <div class="description-item"><strong>Przeciągnij i zapisz</strong><span>Zmień kolejność metodą drag & drop, a następnie zatwierdź ją przyciskiem zapisu.</span></div>
        </div>
      </div>

      <div class="panel selectors">
        <mat-form-field appearance="outline">
          <mat-label>Produkt</mat-label>
          <mat-select [(ngModel)]="selectedProductId" (ngModelChange)="onProductChange()">
            @for (product of products; track product.id) {
              <mat-option [value]="product.id">{{ product.name }}</mat-option>
            }
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Linia</mat-label>
          <mat-select [(ngModel)]="selectedLineId" (ngModelChange)="loadAllocations()">
            @for (line of lines; track line.id) {
              <mat-option [value]="line.id">{{ line.name }} {{ line.active ? '' : '(nieaktywna)' }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
      </div>

      <div class="allocation-grid">
        <div class="panel">
          <div class="list-header">
            <div>
              <h2>Przypisane stanowiska</h2>
              <p class="muted">Przeciagnij wiersze, aby zmienic pozycje.</p>
            </div>
            <button mat-stroked-button type="button" (click)="persistOrder()" [disabled]="!allocations.length">
              <mat-icon>save</mat-icon>
              Zapisz kolejnosc
            </button>
          </div>

          <div cdkDropList class="ordered-list" (cdkDropListDropped)="drop($event)">
            @for (allocation of allocations; track allocation.workstationId; let index = $index) {
              <div class="ordered-row" cdkDrag>
                <span class="position">{{ index + 1 }}</span>
                <div>
                  <strong>{{ allocation.workstation.shortName }}</strong>
                  <span>{{ allocation.workstation.name }}</span>
                </div>
                <span class="pc">{{ allocation.workstation.pcName }}</span>
                <button mat-icon-button class="danger-button" type="button" (click)="remove(allocation.workstationId)" aria-label="Usun przypisanie">
                  <mat-icon>close</mat-icon>
                </button>
              </div>
            } @empty {
              <p class="empty">Brak przypisanych stanowisk dla wybranej linii.</p>
            }
          </div>
        </div>

        <div class="panel">
          <h2>Dostepne stanowiska</h2>
          <div class="available-list">
            @for (workstation of availableWorkstations; track workstation.id) {
              <div class="available-row">
                <div>
                  <strong>{{ workstation.shortName }}</strong>
                  <span>{{ workstation.name }}</span>
                </div>
                <button mat-stroked-button type="button" (click)="add(workstation)">
                  <mat-icon>add</mat-icon>
                  Dodaj stanowisko
                </button>
              </div>
            } @empty {
              <p class="empty">Wszystkie stanowiska sa juz przypisane.</p>
            }
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .selectors {
        display: grid;
        grid-template-columns: repeat(2, minmax(240px, 1fr));
        gap: 14px;
      }

      .allocation-grid {
        display: grid;
        grid-template-columns: minmax(0, 1.35fr) minmax(320px, 0.75fr);
        gap: 18px;
      }

      h2 {
        margin: 0 0 4px;
        font-size: 20px;
      }

      .list-header {
        display: flex;
        justify-content: space-between;
        gap: 16px;
        align-items: flex-start;
        margin-bottom: 16px;
      }

      .ordered-list,
      .available-list {
        display: grid;
        gap: 10px;
      }

      .ordered-row,
      .available-row {
        display: grid;
        grid-template-columns: 44px minmax(0, 1fr) auto auto;
        gap: 12px;
        align-items: center;
        min-height: 64px;
        padding: 10px 12px;
        border: 1px solid var(--app-border);
        border-radius: 8px;
        background: #ffffff;
      }

      .available-row {
        grid-template-columns: minmax(0, 1fr) auto;
      }

      .ordered-row span,
      .available-row span {
        display: block;
        color: var(--app-muted);
        font-size: 13px;
      }

      .position {
        display: grid !important;
        place-items: center;
        width: 34px;
        height: 34px;
        border-radius: 50%;
        background: var(--app-accent-soft);
        color: var(--app-accent-strong) !important;
        font-weight: 800;
      }

      .pc {
        font-weight: 600;
      }

      .empty {
        margin: 0;
        padding: 18px;
        border: 1px dashed var(--app-border);
        border-radius: 8px;
        color: var(--app-muted);
      }

      .cdk-drag-preview {
        box-shadow: 0 10px 28px rgba(20, 39, 58, 0.16);
      }

      @media (max-width: 1050px) {
        .allocation-grid,
        .selectors {
          grid-template-columns: 1fr;
        }

        .ordered-row,
        .available-row {
          grid-template-columns: 40px minmax(0, 1fr);
        }

        .ordered-row button,
        .available-row button,
        .pc {
          grid-column: 2;
        }
      }
    `,
  ],
})
export class AllocationsComponent implements OnInit {
  products: Product[] = [];
  lines: AssemblyLine[] = [];
  workstations: Workstation[] = [];
  allocations: Allocation[] = [];
  selectedProductId = '';
  selectedLineId = '';

  constructor(
    private readonly api: ApiService,
    private readonly snackBar: MatSnackBar,
  ) {}

  get availableWorkstations(): Workstation[] {
    const assignedIds = new Set(this.allocations.map((allocation) => allocation.workstationId));
    return this.workstations.filter((workstation) => !assignedIds.has(workstation.id));
  }

  ngOnInit() {
    this.api.products().subscribe((products) => {
      this.products = products;
      this.selectedProductId = products[0]?.id || '';
      this.onProductChange();
    });
    this.api.workstations().subscribe((workstations) => (this.workstations = workstations));
  }

  onProductChange() {
    this.selectedLineId = '';
    this.allocations = [];
    this.api.assemblyLines(this.selectedProductId).subscribe((lines) => {
      this.lines = lines;
      this.selectedLineId = lines[0]?.id || '';
      this.loadAllocations();
    });
  }

  loadAllocations() {
    if (!this.selectedLineId) {
      this.allocations = [];
      return;
    }

    this.api.allocations(this.selectedLineId).subscribe((allocations) => (this.allocations = allocations));
  }

  add(workstation: Workstation) {
    if (!this.selectedLineId) {
      return;
    }

    this.api.addAllocation(this.selectedLineId, workstation.id, this.allocations.length + 1).subscribe({
      next: (allocations) => (this.allocations = allocations),
      error: () => this.snackBar.open('Nie udalo sie przypisac stanowiska.', 'OK', { duration: 3000 }),
    });
  }

  remove(workstationId: string) {
    if (!this.selectedLineId) {
      return;
    }

    this.api.removeAllocation(this.selectedLineId, workstationId).subscribe({
      next: (allocations) => (this.allocations = allocations),
      error: () => this.snackBar.open('Nie udalo sie usunac przypisania.', 'OK', { duration: 3000 }),
    });
  }

  drop(event: CdkDragDrop<Allocation[]>) {
    moveItemInArray(this.allocations, event.previousIndex, event.currentIndex);
    this.allocations = this.allocations.map((allocation, index) => ({ ...allocation, position: index + 1 }));
  }

  persistOrder() {
    if (!this.selectedLineId) {
      return;
    }

    const items = this.allocations.map((allocation, index) => ({
      workstationId: allocation.workstationId,
      position: index + 1,
    }));
    this.api.reorderAllocations(this.selectedLineId, items).subscribe({
      next: (allocations) => {
        this.allocations = allocations;
        this.snackBar.open('Kolejnosc zostala zapisana.', 'OK', { duration: 2500 });
      },
      error: () => this.snackBar.open('Nie udalo sie zapisac kolejnosci.', 'OK', { duration: 3000 }),
    });
  }
}
