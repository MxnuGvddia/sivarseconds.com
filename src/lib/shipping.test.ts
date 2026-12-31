import test from "node:test";
import assert from "node:assert/strict";
import { calcularEnvio, calcularTotal } from "./shipping.ts";

test("1 prenda: subtotal 6.99 => envío 2.75", () => {
  const r = calcularEnvio({ subtotal: 6.99, cantidadPrendas: 1 });
  assert.equal(r.envio, 2.75);
  assert.equal(r.incluido, false);
});

test("1 prenda: subtotal 7.00 => envío 2.25 (límite)", () => {
  const r = calcularEnvio({ subtotal: 7.0, cantidadPrendas: 1 });
  assert.equal(r.envio, 2.25);
});

test("1 prenda: subtotal 11.99 => envío 2.25", () => {
  const r = calcularEnvio({ subtotal: 11.99, cantidadPrendas: 1 });
  assert.equal(r.envio, 2.25);
});

test("1 prenda: subtotal 12.00 => envío 1.50 (límite)", () => {
  const r = calcularEnvio({ subtotal: 12.0, cantidadPrendas: 1 });
  assert.equal(r.envio, 1.5);
});

test("1 prenda: subtotal 17.99 => envío 1.50", () => {
  const r = calcularEnvio({ subtotal: 17.99, cantidadPrendas: 1 });
  assert.equal(r.envio, 1.5);
});

test("1 prenda: subtotal 18.00 => envío incluido (límite)", () => {
  const r = calcularEnvio({ subtotal: 18.0, cantidadPrendas: 1 });
  assert.equal(r.envio, 0);
  assert.equal(r.incluido, true);
  assert.equal(r.etiqueta, "Envío incluido");
});

test("2 prendas: envío incluido aunque el subtotal sea bajo", () => {
  const r = calcularEnvio({ subtotal: 5.0, cantidadPrendas: 2 });
  assert.equal(r.envio, 0);
  assert.equal(r.incluido, true);
});

test("3 prendas: envío incluido", () => {
  const r = calcularEnvio({ subtotal: 10.0, cantidadPrendas: 3 });
  assert.equal(r.envio, 0);
});

test("1 prenda barata: subtotal 3.00 => envío 2.75", () => {
  const r = calcularEnvio({ subtotal: 3.0, cantidadPrendas: 1 });
  assert.equal(r.envio, 2.75);
});

test("calcularTotal suma subtotal + envío", () => {
  const r = calcularTotal({ subtotal: 11.99, cantidadPrendas: 1 });
  assert.equal(r.subtotal, 11.99);
  assert.equal(r.envio, 2.25);
  assert.equal(r.total, 14.24);
});

test("calcularTotal con 2 prendas", () => {
  const r = calcularTotal({ subtotal: 6.99, cantidadPrendas: 2 });
  assert.equal(r.total, 6.99);
  assert.equal(r.etiquetaEnvio, "Envío incluido");
});

test("rechaza subtotal inválido", () => {
  assert.throws(() => calcularEnvio({ subtotal: -1, cantidadPrendas: 1 }));
  assert.throws(() => calcularEnvio({ subtotal: Number.NaN, cantidadPrendas: 1 }));
});

test("rechaza cantidadPrendas inválida", () => {
  assert.throws(() => calcularEnvio({ subtotal: 10, cantidadPrendas: -1 }));
  assert.throws(() => calcularEnvio({ subtotal: 10, cantidadPrendas: 1.5 }));
});
