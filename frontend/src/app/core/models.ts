export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface User {
  id: string;
  email: string;
}

export interface Product {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  _count?: { assemblyLines: number };
}

export interface AssemblyLine {
  id: string;
  name: string;
  active: boolean;
  productId: string;
  product?: Product;
  createdAt: string;
  updatedAt: string;
  _count?: { workstations: number };
}

export interface Workstation {
  id: string;
  shortName: string;
  name: string;
  pcName: string;
  createdAt: string;
  updatedAt: string;
  _count?: { assemblyLines: number };
}

export interface Allocation {
  id: string;
  assemblyLineId: string;
  workstationId: string;
  position: number;
  workstation: Workstation;
}
