import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatIconModule, MatInputModule, MatSnackBarModule],
  template: `
    <main class="login-page">
      <section class="intro">
        <div class="brand-mark">AL</div>
        <h1>Menedzer linii montazowej</h1>
        <p>Zarządzaj produktami, liniami, stanowiskami i kolejnością przypisań w jednym panelu administracyjnym.</p>
      </section>

      <mat-card class="login-card">
        <mat-card-header>
          <mat-card-title>Logowanie</mat-card-title>
          <mat-card-subtitle>Dane demo: admin@example.com / admin123</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <div class="login-description">
            <strong>Po zalogowaniu możesz:</strong>
            <span>edytować dane produkcyjne, filtrować linie po produkcie oraz ustawiać kolejność stanowisk na linii.</span>
          </div>
          <form [formGroup]="form" (ngSubmit)="submit()">
            <mat-form-field appearance="outline">
              <mat-label>Email</mat-label>
              <input matInput type="email" formControlName="email" autocomplete="email">
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Haslo</mat-label>
              <input matInput type="password" formControlName="password" autocomplete="current-password">
            </mat-form-field>

            <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid || loading">
              <mat-icon>login</mat-icon>
              Zaloguj
            </button>
          </form>
        </mat-card-content>
      </mat-card>
    </main>
  `,
  styles: [
    `
      .login-page {
        min-height: 100vh;
        display: grid;
        grid-template-columns: minmax(260px, 520px) minmax(320px, 430px);
        gap: 48px;
        align-items: center;
        justify-content: center;
        padding: 40px;
        background:
          linear-gradient(135deg, rgba(29, 78, 216, 0.12), transparent 36%),
          var(--app-bg);
      }

      .intro h1 {
        margin: 18px 0 12px;
        font-size: 44px;
        line-height: 1.05;
      }

      .intro p {
        margin: 0;
        color: var(--app-muted);
        font-size: 18px;
        line-height: 1.6;
      }

      .brand-mark {
        display: grid;
        place-items: center;
        width: 52px;
        height: 52px;
        border-radius: 10px;
        background: var(--app-accent);
        color: #ffffff;
        font-weight: 800;
      }

      .login-description {
        display: grid;
        gap: 4px;
        margin-top: 16px;
        padding: 12px;
        border: 1px solid #dbe8f7;
        border-radius: 8px;
        background: #f8fbff;
        color: var(--app-muted);
        line-height: 1.45;
      }

      .login-description strong {
        color: var(--app-accent-strong);
      }

      .login-card {
        border-radius: 8px;
        box-shadow: 0 18px 42px rgba(20, 39, 58, 0.12);
      }

      form {
        display: grid;
        gap: 14px;
        margin-top: 18px;
      }

      button {
        height: 46px;
      }

      @media (max-width: 820px) {
        .login-page {
          grid-template-columns: 1fr;
          padding: 24px;
        }

        .intro h1 {
          font-size: 34px;
        }
      }
    `,
  ],
})
export class LoginComponent {
  loading = false;
  private readonly fb = inject(FormBuilder);
  readonly form = this.fb.nonNullable.group({
    email: ['admin@example.com', [Validators.required, Validators.email]],
    password: ['admin123', [Validators.required, Validators.minLength(6)]],
  });

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router,
    private readonly snackBar: MatSnackBar,
  ) {}

  submit() {
    if (this.form.invalid) {
      return;
    }

    this.loading = true;
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: () => void this.router.navigateByUrl('/'),
      error: () => {
        this.loading = false;
        this.snackBar.open('Niepoprawne dane logowania albo backend nie odpowiada.', 'OK', { duration: 3500 });
      },
    });
  }
}

