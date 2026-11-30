export interface MudanzaFaqItem {
  q: string;
  a: string;
}

/** Editorial answers for the neutral planning product; no provider claims or guarantees. */
export const MUDANZA_FAQ: MudanzaFaqItem[] = [
  { q: "¿Qué información necesito para estimar una mudanza?", a: "Prepará las direcciones o zonas de origen y destino, la fecha estimada, el tamaño del traslado y cualquier detalle de acceso, como pisos, ascensores o muebles voluminosos." },
  { q: "¿La estimación de MudanzaPro es un presupuesto definitivo?", a: "No. Es una referencia orientativa para organizar la solicitud. El precio y las condiciones finales deben ser confirmados por el proveedor que cotice el servicio, según el inventario, el recorrido y los accesos." },
  { q: "¿Qué servicios conviene consultar antes de contratar?", a: "Según las necesidades del traslado, podés consultar por transporte, carga y descarga, embalaje, desmontaje y montaje, maniobras en altura o guardamuebles. La disponibilidad y las condiciones dependen de cada proveedor." },
  { q: "¿MudanzaPro realiza mudanzas?", a: "No. MudanzaPro es una herramienta independiente de planificación y estimación. No presta directamente servicios de transporte ni funciona como directorio de empresas." },
  { q: "¿Qué zonas contempla la planificación?", a: "La herramienta está orientada a organizar mudanzas en Mendoza, Argentina. La cobertura real, los recorridos disponibles y la posibilidad de prestar un servicio deben confirmarse con el proveedor correspondiente." }
];
