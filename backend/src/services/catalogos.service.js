// [Evelyn · T15 · Servicio de lectura de catálogos]
import { listarCategorias } from '../models/categoria.model.js';
import { listarUsuarios } from '../models/usuario.model.js';

export async function obtenerCategorias() {
  return listarCategorias();
}

export async function obtenerUsuarios() {
  return listarUsuarios();
}
