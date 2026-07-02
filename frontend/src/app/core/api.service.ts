import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Allocation, AssemblyLine, Product, Workstation } from './models';

const API_URL = 'http://localhost:3000';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private readonly http: HttpClient) {}

  products(): Observable<Product[]> {
    return this.http.get<Product[]>(`${API_URL}/products`);
  }

  createProduct(data: Pick<Product, 'name'>): Observable<Product> {
    return this.http.post<Product>(`${API_URL}/products`, data);
  }

  updateProduct(id: string, data: Partial<Pick<Product, 'name'>>): Observable<Product> {
    return this.http.patch<Product>(`${API_URL}/products/${id}`, data);
  }

  deleteProduct(id: string): Observable<Product> {
    return this.http.delete<Product>(`${API_URL}/products/${id}`);
  }

  assemblyLines(productId?: string): Observable<AssemblyLine[]> {
    const query = productId ? `?productId=${productId}` : '';
    return this.http.get<AssemblyLine[]>(`${API_URL}/assembly-lines${query}`);
  }

  createAssemblyLine(data: Pick<AssemblyLine, 'name' | 'productId'> & Partial<Pick<AssemblyLine, 'active'>>): Observable<AssemblyLine> {
    return this.http.post<AssemblyLine>(`${API_URL}/assembly-lines`, data);
  }

  updateAssemblyLine(id: string, data: Partial<Pick<AssemblyLine, 'name' | 'productId' | 'active'>>): Observable<AssemblyLine> {
    return this.http.patch<AssemblyLine>(`${API_URL}/assembly-lines/${id}`, data);
  }

  deleteAssemblyLine(id: string): Observable<AssemblyLine> {
    return this.http.delete<AssemblyLine>(`${API_URL}/assembly-lines/${id}`);
  }

  workstations(): Observable<Workstation[]> {
    return this.http.get<Workstation[]>(`${API_URL}/workstations`);
  }

  createWorkstation(data: Pick<Workstation, 'shortName' | 'name' | 'pcName'>): Observable<Workstation> {
    return this.http.post<Workstation>(`${API_URL}/workstations`, data);
  }

  updateWorkstation(id: string, data: Partial<Pick<Workstation, 'shortName' | 'name' | 'pcName'>>): Observable<Workstation> {
    return this.http.patch<Workstation>(`${API_URL}/workstations/${id}`, data);
  }

  deleteWorkstation(id: string): Observable<Workstation> {
    return this.http.delete<Workstation>(`${API_URL}/workstations/${id}`);
  }

  allocations(assemblyLineId: string): Observable<Allocation[]> {
    return this.http.get<Allocation[]>(`${API_URL}/assembly-lines/${assemblyLineId}/workstations`);
  }

  addAllocation(assemblyLineId: string, workstationId: string, position: number): Observable<Allocation[]> {
    return this.http.post<Allocation[]>(`${API_URL}/assembly-lines/${assemblyLineId}/workstations`, { workstationId, position });
  }

  reorderAllocations(assemblyLineId: string, items: Array<{ workstationId: string; position: number }>): Observable<Allocation[]> {
    return this.http.patch<Allocation[]>(`${API_URL}/assembly-lines/${assemblyLineId}/workstations/reorder`, { items });
  }

  removeAllocation(assemblyLineId: string, workstationId: string): Observable<Allocation[]> {
    return this.http.delete<Allocation[]>(`${API_URL}/assembly-lines/${assemblyLineId}/workstations/${workstationId}`);
  }
}
