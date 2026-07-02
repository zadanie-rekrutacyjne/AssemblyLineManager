# Menedżer linii montażowej
Autor: Kamil Szymoniak
kontakt: kamil.szymoniak@gmail.com

Aplikacja full stack przygotowana jako zadanie rekrutacyjne. System pozwala zarządzać prostą strukturą produkcyjną:

- produktami,
- liniami montażowymi,
- stanowiskami roboczymi,
- przypisaniami stanowisk do linii z zachowaniem kolejności.

## Stack technologiczny

Backend:

- Node.js
- TypeScript
- NestJS
- Prisma ORM
- PostgreSQL
- JWT
- bcrypt
- class-validator
- Swagger / OpenAPI

Frontend:

- Angular
- Angular Material
- Reactive Forms
- Angular Router
- HTTP Interceptor
- Route Guard
- RxJS
- Angular CDK DragDrop

Infrastruktura lokalna:

- Docker Compose
- PostgreSQL jako kontener

## Wymagania lokalne

- Node.js 22+ albo 24+
- pnpm 10+
- Docker Desktop

## Uruchomienie projektu

### 1. Instalacja zależności

```bash
pnpm install
```

### 2. Uruchomienie bazy PostgreSQL

```bash
docker compose up -d postgres
```

### 3. Konfiguracja backendu

PowerShell:

```powershell
Copy-Item backend/.env.example backend/.env
```

Bash:

```bash
cp backend/.env.example backend/.env
```

Domyślny connection string w `backend/.env.example`:

```text
DATABASE_URL="postgresql://assembly:assembly@127.0.0.1:55433/assembly_line_manager?schema=public"
```

### 4. Migracje bazy danych

```bash
pnpm --filter backend prisma:migrate
```

Ta komenda tworzy tabele na podstawie migracji Prisma znajdującej się w `backend/prisma/migrations`.

### 5. Seed danych demonstracyjnych

```bash
pnpm --filter backend prisma:seed
```

Seed dodaje przykładowego użytkownika, produkty, linie montażowe, stanowiska i pierwsze przypisania stanowisk do linii.

### 6. Uruchomienie backendu

```bash
pnpm dev:backend
```

Backend działa pod adresem:

```text
http://localhost:3000
```

Swagger UI jest dostępny pod adresem:

```text
http://localhost:3000/api
```

### 7. Uruchomienie frontendu

```bash
pnpm dev:frontend
```

Frontend działa pod adresem:

```text
http://localhost:4200
```

## Dane logowania demo

```text
email: admin@example.com
password: admin123
```

To są dane demonstracyjne tworzone przez seed. Nie należy używać ich produkcyjnie, ale to raczej oczywiste.

## Najważniejsze endpointy

Auth:

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`

Produkty:

- `GET /products`
- `GET /products/:id`
- `POST /products`
- `PATCH /products/:id`
- `DELETE /products/:id`

Linie montażowe:

- `GET /assembly-lines`
- `GET /assembly-lines?productId=:productId`
- `GET /assembly-lines/:id`
- `POST /assembly-lines`
- `PATCH /assembly-lines/:id`
- `DELETE /assembly-lines/:id`

Stanowiska:

- `GET /workstations`
- `GET /workstations/:id`
- `POST /workstations`
- `PATCH /workstations/:id`
- `DELETE /workstations/:id`

Przypisania stanowisk:

- `GET /assembly-lines/:id/workstations`
- `POST /assembly-lines/:id/workstations`
- `PATCH /assembly-lines/:id/workstations/reorder`
- `DELETE /assembly-lines/:id/workstations/:workstationId`

Endpointy biznesowe są zabezpieczone JWT.

## Model danych

Kluczowe encje:

- `User` - użytkownik aplikacji.
- `Product` - produkt, np. `8DAB`, `8DJH`, `Simosec`.
- `AssemblyLine` - linia montażowa należąca do produktu.
- `Workstation` - stanowisko robocze.
- `AssemblyLineWorkstation` - tabela łącząca linie ze stanowiskami.

Najważniejsze pole biznesowe:

```text
AssemblyLineWorkstation.position
```

Pole `position` przechowuje kolejność stanowisk na danej linii montażowej.

W bazie są zdefiniowane ograniczenia:

- unikalność `assemblyLineId + workstationId`,
- unikalność `assemblyLineId + position`.

## Decyzje techniczne

- NestJS został użyty ze względu na czytelną strukturę modułów, DTO, walidację i guardy.
- Prisma odpowiada za schemat bazy, migracje i klienta ORM.
- PostgreSQL (preferuję bardziej od mySQL, sqlLite i innych wynalazków) został wybrany jako relacyjna baza pasująca do modelu przypisań.
- JWT zapewnia proste uwierzytelnianie lokalne bez zewnętrznych usług.
- Angular Material dla ułatwienia bo przyspiesza budowę schludnego panelu administracyjnego.
- Projekt jest typu monorepo, żeby osoba sprawdzająca mogła uruchomić backend i frontend z jednego katalogu.

## Status lokalnej bazy danych

Baza danych nie jest tworzona automatycznie przy samym `pnpm install` ani przy buildzie aplikacji. Do utworzenia kontenera PostgreSQL i tabel wymagane są kroki:

```bash
docker compose up -d postgres
pnpm --filter backend prisma:migrate
pnpm --filter backend prisma:seed
```

Jeżeli Docker nie jest zainstalowany albo nie jest dostępny w `PATH`, baza nie zostanie utworzona, a migracje nie zostaną zastosowane.
W zasadzie to chyba tyle.

Pozdrawiam,
K

