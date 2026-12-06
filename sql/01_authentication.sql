create schema if not exists authentication;

create table if not exists authentication.usuarios (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  correo text not null unique,
  password_hash text,                       -- null si solo entra con Google/Facebook
  verificado boolean not null default false,
  creado_en timestamptz not null default now()
);

create table if not exists authentication.verificaciones (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references authentication.usuarios(id) on delete cascade,
  tipo text not null check (tipo in ('codigo','enlace')),
  hash text not null,                       -- SHA-256 del codigo/token (nunca en claro)
  expira timestamptz not null,
  intentos int not null default 0,
  usado boolean not null default false
);

create table if not exists authentication.identidades (
  proveedor text not null,
  proveedor_id text not null,
  usuario_id uuid not null references authentication.usuarios(id) on delete cascade,
  primary key (proveedor, proveedor_id)
);

create table if not exists authentication.oauth_estados (
  state text primary key,
  proveedor text not null,
  expira timestamptz not null
);

create table if not exists authentication.oauth_codigos (
  hash text primary key,
  usuario_id uuid not null references authentication.usuarios(id) on delete cascade,
  expira timestamptz not null,
  usado boolean not null default false
);
