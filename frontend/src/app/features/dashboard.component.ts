import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../core/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatCardModule, MatIconModule],
  template: `
    <section class="page">
      <div class="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Operacyjny podglad struktur produkcyjnych i szybkie przejscia do modulow.</p>
        </div>
        <a mat-flat-button color="primary" routerLink="/allocations">
          <mat-icon>format_list_numbered</mat-icon>
          Przypisania
        </a>
      </div>

      <div class="stats">
        @for (item of stats; track item.label) {
          <mat-card>
            <mat-card-content>
              <mat-icon>{{ item.icon }}</mat-icon>
              <span>{{ item.label }}</span>
              <strong>{{ item.value }}</strong>
            </mat-card-content>
          </mat-card>
        }
      </div>

      <div class="panel module-note">
        <p class="module-note-title"><mat-icon>info</mat-icon> Co obejmuje panel</p>
        <div class="description-grid">
          <div class="description-item"><strong>Szybki przegląd</strong><span>Licznik pokazuje aktualną skalę danych w systemie.</span></div>
          <div class="description-item"><strong>Nawigacja operacyjna</strong><span>Przejdź bezpośrednio do modułu, w którym chcesz wykonać pracę.</span></div>
          <div class="description-item"><strong>Kontrola konfiguracji</strong><span>Najważniejszy przepływ to przypisanie stanowisk do linii we właściwej kolejności.</span></div>
        </div>
      </div>

      <div class="panel quick">
        <a mat-stroked-button routerLink="/products"><mat-icon>inventory_2</mat-icon> Produkty</a>
        <a mat-stroked-button routerLink="/assembly-lines"><mat-icon>precision_manufacturing</mat-icon> Linie</a>
        <a mat-stroked-button routerLink="/workstations"><mat-icon>desktop_windows</mat-icon> Stanowiska</a>
      </div>
    </section>
  `,
  styles: [
    `
      .stats {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 16px;
      }

      mat-card-content {
        display: grid;
        gap: 8px;
      }

      mat-icon {
        color: var(--app-accent);
      }

      span {
        color: var(--app-muted);
        font-weight: 600;
      }

      strong {
        font-size: 34px;
      }

      .quick {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
      }

      @media (max-width: 760px) {
        .stats {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class DashboardComponent implements OnInit {
  stats = [
    { label: 'Produkty', value: 0, icon: 'inventory_2' },
    { label: 'Linie montazowe', value: 0, icon: 'precision_manufacturing' },
    { label: 'Stanowiska', value: 0, icon: 'desktop_windows' },
  ];

  constructor(private readonly api: ApiService) {}

  ngOnInit() {
    forkJoin({
      products: this.api.products(),
      lines: this.api.assemblyLines(),
      workstations: this.api.workstations(),
    }).subscribe(({ products, lines, workstations }) => {
      this.stats = [
        { label: 'Produkty', value: products.length, icon: 'inventory_2' },
        { label: 'Linie montazowe', value: lines.length, icon: 'precision_manufacturing' },
        { label: 'Stanowiska', value: workstations.length, icon: 'desktop_windows' },
      ];
    });
  }
}
