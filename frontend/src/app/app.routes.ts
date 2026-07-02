import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { LayoutComponent } from './core/layout.component';
import { AllocationsComponent } from './features/allocations.component';
import { AssemblyLinesComponent } from './features/assembly-lines.component';
import { DashboardComponent } from './features/dashboard.component';
import { LoginComponent } from './features/login.component';
import { ProductsComponent } from './features/products.component';
import { WorkstationsComponent } from './features/workstations.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', component: DashboardComponent },
      { path: 'products', component: ProductsComponent },
      { path: 'assembly-lines', component: AssemblyLinesComponent },
      { path: 'workstations', component: WorkstationsComponent },
      { path: 'allocations', component: AllocationsComponent },
    ],
  },
  { path: '**', redirectTo: '' },
];
