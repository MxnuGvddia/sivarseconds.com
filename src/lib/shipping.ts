/**
 * Cálculo de envío SIVAR Seconds.
 * Fuente única de verdad: no escribir valores de envío fuera de este archivo.
 *
 * Reglas:
 * - 2 o más prendas en el carrito => envío incluido ($0.00)
 * - Subtotal < $7.00  => $2.75
 * - Subtotal < $12.00 => $2.25
 * - Subtotal < $18.00 => $1.50
 * - Subtotal >= $18.00 => incluido ($0.00)
 *
 * Los montos se calculan en centavos enteros para evitar errores de punto flotante.
 */

export interface ShippingInput {
  /** Subtotal del carrito en dólares (ej. 11.99). */
  subtotal: number;
  /** Cantidad total de prendas en el carrito. */
  cantidadPrendas: number;
}

export interface ShippingResult {
  /** Envío en dólares. */
  envio: number;
  /** Envío en centavos (entero). */
  envioCentavos: number;
  /** true cuando el envío queda incluido. */
  incluido: boolean;
  /** Etiqueta lista para mostrar en UI. */
  etiqueta: string;
}

const CENTAVOS_POR_DOLAR = 100;

function aCentavos(dolares: number): number {
  // Redondeo a centavos para evitar artefactos de float.
  return Math.round(dolares * CENTAVOS_POR_DOLAR);
}

export function calcularEnvio({ subtotal, cantidadPrendas }: ShippingInput): ShippingResult {
  if (!Number.isFinite(subtotal) || subtotal < 0) {
    throw new Error("subtotal inválido");
  }
  if (!Number.isInteger(cantidadPrendas) || cantidadPrendas < 0) {
    throw new Error("cantidadPrendas inválida");
  }

  let envioCentavos: number;

  if (cantidadPrendas >= 2) {
    envioCentavos = 0;
  } else {
    const subtotalCentavos = aCentavos(subtotal);
    if (subtotalCentavos < 700) {
      envioCentavos = 275;
    } else if (subtotalCentavos < 1200) {
      envioCentavos = 225;
    } else if (subtotalCentavos < 1800) {
      envioCentavos = 150;
    } else {
      envioCentavos = 0;
    }
  }

  const incluido = envioCentavos === 0;
  const envio = envioCentavos / CENTAVOS_POR_DOLAR;
  const etiqueta = incluido ? "Envío incluido" : `Envío $${envio.toFixed(2)}`;

  return { envio, envioCentavos, incluido, etiqueta };
}

export function calcularTotal(input: ShippingInput): { subtotal: number; envio: number; total: number; etiquetaEnvio: string } {
  const { envio, etiqueta } = calcularEnvio(input);
  const totalCentavos = aCentavos(input.subtotal) + aCentavos(envio);
  return {
    subtotal: input.subtotal,
    envio,
    total: totalCentavos / CENTAVOS_POR_DOLAR,
    etiquetaEnvio: etiqueta,
  };
}
