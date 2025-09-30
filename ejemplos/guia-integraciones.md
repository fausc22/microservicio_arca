🔢 ¿Por qué crea el SIGUIENTE comprobante?
El sistema funciona así:

Consulta a ARCA: "¿Cuál fue el último número de factura emitido?"
ARCA responde: "El último fue el número 5"
El sistema calcula: 5 + 1 = 6
Crea la factura: Con el número 6

Esto es correcto porque:

✅ Los números deben ser consecutivos
✅ ARCA rechaza números duplicados
✅ Evita conflictos de numeración


📋 Ejemplos Completos de Body para cada Factura
Como Responsable Inscripto, puedes emitir facturas A, B o C dependiendo del cliente:
1️⃣ FACTURA A (A otro Responsable Inscripto)
Cuándo usarla: Cuando tu cliente es una empresa inscripta en IVA (tiene CUIT)
json{
  "tipoComprobante": 1,
  "concepto": 1,
  "cliente": {
    "tipoDocumento": 80,
    "numeroDocumento": "30715555559",
    "condicionIVA": 1
  },
  "items": [
    {
      "descripcion": "Servicio de Consultoría",
      "cantidad": 10,
      "precioUnitario": 50000,
      "alicuotaIVA": 5
    },
    {
      "descripcion": "Desarrollo de Software",
      "cantidad": 1,
      "precioUnitario": 300000,
      "alicuotaIVA": 5
    }
  ]
}
Explicación de cada campo:
javascript{
  "tipoComprobante": 1,              // 1 = Factura A (IVA discriminado)
  "concepto": 1,                      // 1 = Productos, 2 = Servicios, 3 = Ambos
  
  "cliente": {
    "tipoDocumento": 80,              // 80 = CUIT (obligatorio para Factura A)
    "numeroDocumento": "30715555559", // ← CAMBIA: CUIT del cliente (sin guiones)
    "condicionIVA": 1                 // 1 = Responsable Inscripto (obligatorio para Factura A)
  },
  
  "items": [
    {
      "descripcion": "Tu producto/servicio",  // ← CAMBIA: Descripción
      "cantidad": 10,                         // ← CAMBIA: Cantidad
      "precioUnitario": 50000,                // ← CAMBIA: Precio SIN IVA
      "alicuotaIVA": 5                        // 5 = 21% (el más común)
    }
  ]
}
Cálculo automático:

Neto: (10 × 50.000) + (1 × 300.000) = $800.000
IVA 21%: $800.000 × 0.21 = $168.000
TOTAL: $968.000


2️⃣ FACTURA B (A Consumidor Final, Monotributista o Exento)
Cuándo usarla: Para clientes que NO son Responsables Inscriptos:

Consumidores finales
Monotributistas
Exentos

Opción A: Consumidor Final (sin documento)
json{
  "tipoComprobante": 6,
  "concepto": 1,
  "cliente": {
    "tipoDocumento": 99,
    "numeroDocumento": 0,
    "condicionIVA": 5
  },
  "items": [
    {
      "descripcion": "Notebook HP",
      "cantidad": 1,
      "precioUnitario": 500000,
      "alicuotaIVA": 5
    },
    {
      "descripcion": "Mouse inalámbrico",
      "cantidad": 2,
      "precioUnitario": 15000,
      "alicuotaIVA": 5
    }
  ]
}
Opción B: Consumidor Final con DNI
json{
  "tipoComprobante": 6,
  "concepto": 1,
  "cliente": {
    "tipoDocumento": 96,
    "numeroDocumento": "35123456",
    "condicionIVA": 5
  },
  "items": [
    {
      "descripcion": "Producto",
      "cantidad": 1,
      "precioUnitario": 100000,
      "alicuotaIVA": 5
    }
  ]
}
Opción C: Monotributista
json{
  "tipoComprobante": 6,
  "concepto": 1,
  "cliente": {
    "tipoDocumento": 80,
    "numeroDocumento": "20345678901",
    "condicionIVA": 6
  },
  "items": [
    {
      "descripcion": "Servicio de Diseño",
      "cantidad": 1,
      "precioUnitario": 80000,
      "alicuotaIVA": 5
    }
  ]
}
Explicación:
javascript{
  "tipoComprobante": 6,          // 6 = Factura B (IVA incluido en el total)
  "concepto": 1,
  
  // Para CONSUMIDOR FINAL:
  "cliente": {
    "tipoDocumento": 99,         // 99 = Sin documento
    "numeroDocumento": 0,        // 0 cuando es consumidor final sin doc
    "condicionIVA": 5            // 5 = Consumidor Final
  }
  
  // Para CONSUMIDOR FINAL CON DNI:
  "cliente": {
    "tipoDocumento": 96,         // 96 = DNI
    "numeroDocumento": "35123456", // ← CAMBIA: DNI sin puntos
    "condicionIVA": 5            // 5 = Consumidor Final
  }
  
  // Para MONOTRIBUTISTA:
  "cliente": {
    "tipoDocumento": 80,         // 80 = CUIT
    "numeroDocumento": "20345678901", // ← CAMBIA: CUIT del monotributista
    "condicionIVA": 6            // 6 = Responsable Monotributo
  }
}

3️⃣ FACTURA C (Operaciones exentas)
Cuándo usarla: Para clientes exentos de IVA o exportaciones
json{
  "tipoComprobante": 11,
  "concepto": 1,
  "cliente": {
    "tipoDocumento": 80,
    "numeroDocumento": "30715555559",
    "condicionIVA": 4
  },
  "items": [
    {
      "descripcion": "Servicio educativo",
      "cantidad": 1,
      "precioUnitario": 100000,
      "alicuotaIVA": 3
    }
  ]
}
Explicación:
javascript{
  "tipoComprobante": 11,         // 11 = Factura C (sin IVA)
  "concepto": 1,
  
  "cliente": {
    "tipoDocumento": 80,         // 80 = CUIT
    "numeroDocumento": "30715555559", // ← CAMBIA: CUIT del cliente exento
    "condicionIVA": 4            // 4 = Exento
  },
  
  "items": [
    {
      "descripcion": "Servicio exento",
      "cantidad": 1,
      "precioUnitario": 100000,
      "alicuotaIVA": 3           // 3 = 0% (sin IVA)
    }
  ]
}

📊 Tabla Resumen: ¿Qué Factura Usar?
ClienteTipo FacturatipoComprobantecondicionIVAEjemploEmpresa con CUIT (Responsable Inscripto)Factura A11Venta B2BConsumidor Final (sin doc)Factura B65Venta retailConsumidor Final (con DNI)Factura B65Venta con identificaciónMonotributistaFactura B66Venta a freelancerCliente ExentoFactura C114Servicios educativos

🎯 Guía de Decisión Rápida
¿Tu cliente tiene CUIT y es Responsable Inscripto?
├─ SÍ → Factura A (tipo 1, condIVA 1)
└─ NO → ¿Es Monotributista?
    ├─ SÍ → Factura B (tipo 6, condIVA 6)
    └─ NO → ¿Es Exento?
        ├─ SÍ → Factura C (tipo 11, condIVA 4)
        └─ NO → Factura B Consumidor Final (tipo 6, condIVA 5)

🔧 Ejemplos de Uso de la API
Crear Factura A
bashcurl -X POST http://localhost:3000/api/facturas \
  -H "Content-Type: application/json" \
  -d '{
    "tipoComprobante": 1,
    "concepto": 1,
    "cliente": {
      "tipoDocumento": 80,
      "numeroDocumento": "30715555559",
      "condicionIVA": 1
    },
    "items": [
      {
        "descripcion": "Servicio",
        "cantidad": 1,
        "precioUnitario": 100000,
        "alicuotaIVA": 5
      }
    ]
  }'
Crear Factura B
bashcurl -X POST http://localhost:3000/api/facturas \
  -H "Content-Type: application/json" \
  -d '{
    "tipoComprobante": 6,
    "concepto": 1,
    "cliente": {
      "tipoDocumento": 99,
      "numeroDocumento": 0,
      "condicionIVA": 5
    },
    "items": [
      {
        "descripcion": "Producto",
        "cantidad": 1,
        "precioUnitario": 100000,
        "alicuotaIVA": 5
      }
    ]
  }'
Crear Factura C
bashcurl -X POST http://localhost:3000/api/facturas \
  -H "Content-Type: application/json" \
  -d '{
    "tipoComprobante": 11,
    "concepto": 1,
    "cliente": {
      "tipoDocumento": 80,
      "numeroDocumento": "30715555559",
      "condicionIVA": 4
    },
    "items": [
      {
        "descripcion": "Servicio Exento",
        "cantidad": 1,
        "precioUnitario": 100000,
        "alicuotaIVA": 3
      }
    ]
  }'

⚠️ Combinaciones PROHIBIDAS por ARCA

❌ Factura A con condicionIVA: 5 (Consumidor Final)
❌ Factura A con condicionIVA: 6 (Monotributista)
❌ Factura B con condicionIVA: 1 (Responsable Inscripto)

El sistema valida automáticamente estas combinaciones y te dará error antes de enviar a ARCA.