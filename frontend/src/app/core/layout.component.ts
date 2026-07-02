import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatButtonModule, MatIconModule, MatListModule, MatSidenavModule, MatToolbarModule],
  template: `
    <mat-sidenav-container class="shell">
      <mat-sidenav mode="side" opened class="sidebar">
        <div class="brand">
          <div class="brand-mark">AL</div>
          <div>
            <strong>Menedzer linii</strong>
            <span>montazowej</span>
          </div>
        </div>

        <mat-nav-list>
          <a mat-list-item routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
            <mat-icon matListItemIcon>space_dashboard</mat-icon>
            <span matListItemTitle>Dashboard</span>
          </a>
          <a mat-list-item routerLink="/products" routerLinkActive="active">
            <mat-icon matListItemIcon>inventory_2</mat-icon>
            <span matListItemTitle>Produkty</span>
          </a>
          <a mat-list-item routerLink="/assembly-lines" routerLinkActive="active">
            <mat-icon matListItemIcon>precision_manufacturing</mat-icon>
            <span matListItemTitle>Linie montazowe</span>
          </a>
          <a mat-list-item routerLink="/workstations" routerLinkActive="active">
            <mat-icon matListItemIcon>desktop_windows</mat-icon>
            <span matListItemTitle>Stanowiska</span>
          </a>
          <a mat-list-item routerLink="/allocations" routerLinkActive="active">
            <mat-icon matListItemIcon>format_list_numbered</mat-icon>
            <span matListItemTitle>Przypisania</span>
          </a>
        </mat-nav-list>
      </mat-sidenav>

      <mat-sidenav-content>
        <mat-toolbar class="topbar">
          <span>Assembly Line Manager</span>
          <span class="spacer"></span>
          <span class="user">{{ auth.user()?.email || 'admin@example.com' }}</span>
          <button mat-stroked-button type="button" (click)="auth.logout()">
            <mat-icon>logout</mat-icon>
            Wyloguj
          </button>
        </mat-toolbar>
        <main class="content">
          <router-outlet />
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [
    `
      .shell {
        min-height: 100vh;
        background: var(--app-bg);
      }

      .sidebar {
        width: 260px;
        border-right: 1px solid var(--app-border);
        background: #ffffff;
      }

      .brand {
        display: flex;
        gap: 12px;
        align-items: center;
        padding: 22px 20px 16px;
      }

      .brand-mark {
        display: grid;
        place-items: center;
        width: 42px;
        height: 42px;
        border-radius: 8px;
        background: var(--app-accent);
        color: #ffffff;
        font-weight: 800;
      }

      .brand strong,
      .brand span {
        display: block;
        line-height: 1.2;
      }

      .brand span,
      .user {
        color: var(--app-muted);
        font-size: 13px;
      }

      a.active {
        background: var(--app-accent-soft);
        color: var(--app-accent-strong);
      }

      .topbar {
        position: sticky;
        top: 0;
        z-index: 2;
        border-bottom: 1px solid var(--app-border);
        background: rgba(255, 255, 255, 0.94);
        backdrop-filter: blur(12px);
      }

      .spacer {
        flex: 1;
      }

      .content {
        padding: 28px;
      }

      @media (max-width: 900px) {
        .sidebar {
          width: 220px;
        }

        .content {
          padding: 18px;
        }

        .user {
          display: none;
        }
      }
    `,
  ],
})
export class LayoutComponent {
  constructor(readonly auth: AuthService) {}
}
