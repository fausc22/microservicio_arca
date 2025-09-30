# Ejemplos de Uso de la API REST

Esta guía muestra cómo usar el microservicio de facturación mediante peticiones HTTP.

---

## 🏥 Health Check

Verificar que el servicio esté funcionando:

```bash
curl http://localhost:3000/api/health
```

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "estado": "OK",
    "ambiente": "dev",
    "cuit": "20409378472",
    "mensaje": "Servicio de facturación operativo"
  }
}
```

---

## 📝 Crear Factura a Consumidor Final (Simplificado)

El método más simple para crear una Factura B:

```bash
curl -X POST http://localhost:3000/api/facturas/consumidor-final \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {
        "descripcion": "Notebook Dell",
        "cantidad": 1,
        "precioUnitario": 500000,
        "alicuotaIVA": 5
      },
      {
        "descripcion": "Mouse Logitech",
        "cantidad": 2,
        "precioUnitario": 25000,
        "alicuotaIVA": 5
      }
    ]
  }'
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Factura para consumidor final creada exitosamente",
  "data": {
    "exito": true,
    "comprobante": {
      "numero": 1,
      "puntoVenta": 1,
      "tipo": 6,
      "fecha": "2025-09-30",
      "total": 665500
    },
    "autorizacion": {
      "cae": "72345678901234",
      "fechaVencimiento": "2025-10-10",
      "resultado": "A"
    },
    "importes": {
      "neto": 550000,
      "iva": 115500,
      "total": 665500
    }
  }
}
```

---

## 📄 Crear Factura A a Responsable Inscripto

```bash
curl -X POST http://localhost:3000/api/facturas/responsable-inscripto \
  -H "Content-Type: application/json" \
  -d '{
    "cuit": "30715555559",
    "items": [
      {
        "descripcion": "Servicio de Desarrollo Web",
        "cantidad": 40,
        "precioUnitario": 15000,
        "alicuotaIVA": 5
      }
    ]
  }'
```

---

## 📋 Crear Factura (Método General)

Para mayor control sobre todos los parámetros:

```bash
curl -X POST http://localhost:3000/api/facturas \
  -H "Content-Type: application/json" \
  -d '{
    "tipoComprobante": 6,
    "concepto": 1,
    "cliente": {
      "tipoDocumento": 96,
      "numeroDocumento": "35123456",
      "condicionIVA": 5
    },
    "items": [
      {
        "descripcion": "Producto 1",
        "cantidad": 2,
        "precioUnitario": 100000,
        "alicuotaIVA": 5
      },
      {
        "descripcion": "Producto 2",
        "cantidad": 1,
        "precioUnitario": 50000,
        "alicuotaIVA": 5
      }
    ]
  }'
```

### Parámetros Detallados:

#### `tipoComprobante` (obligatorio)
- `1` = Factura A
- `6` = Factura B
- `11` = Factura C
- `3` = Nota de Crédito A
- `8` = Nota de Crédito B
- `2` = Nota de Débito A
- `7` = Nota de Débito B

#### `concepto` (obligatorio)
- `1` = Productos
- `2` = Servicios
- `3` = Productos y Servicios

#### `cliente.tipoDocumento` (obligatorio)
- `80` = CUIT
- `86` = CUIL
- `96` = DNI
- `99` = Consumidor Final (sin documento)

#### `cliente.condicionIVA` (obligatorio)
- `1` = Responsable Inscripto
- `5` = Consumidor Final
- `6` = Responsable Monotributo
- `4` = Exento

#### `items[].alicuotaIVA` (obligatorio)
- `3` = 0% (exento)
- `4` = 10.5%
- `5` = 21% (el más común)
- `6` = 27%
- `8` = 5%
- `9` = 2.5%

---

## 📑 Crear Nota de Crédito

```bash
curl -X POST http://localhost:3000/api/notas-credito \
  -H "Content-Type: application/json" \
  -d '{
    "tipoComprobante": 8,
    "concepto": 1,
    "cliente": {
      "tipoDocumento": 99,
      "numeroDocumento": 0,
      "condicionIVA": 5
    },
    "items": [
      {
        "descripcion": "Devolución de Producto",
        "cantidad": 1,
        "precioUnitario": 50000,
        "alicuotaIVA": 5
      }
    ]
  }'
```

---

## 🔍 Consultar Factura Existente

```bash
curl http://localhost:3000/api/facturas/1/6/1
```

Donde:
- Primer parámetro: Punto de Venta (1)
- Segundo parámetro: Tipo de Comprobante (6 = Factura B)
- Tercer parámetro: Número de Comprobante (1)

---

## 🔢 Obtener Último Número de Comprobante

```bash
# Para tipo de comprobante 6 (Factura B) y punto de venta 1
curl http://localhost:3000/api/ultimo-numero/6/1

# O sin especificar punto de venta (usa el configurado)
curl http://localhost:3000/api/ultimo-numero/6
```

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "ultimoNumero": 5,
    "siguienteNumero": 6
  }
}
```

---

## 📚 Obtener Catálogos

### Tipos de Comprobantes
```bash
curl http://localhost:3000/api/tipos-comprobante
```

### Alícuotas de IVA
```bash
curl http://localhost:3000/api/alicuotas-iva
```

### Condiciones frente al IVA
```bash
curl http://localhost:3000/api/condiciones-iva
```

### Tipos de Documento
```bash
curl http://localhost:3000/api/tipos-documento
```

### Puntos de Venta
```bash
curl http://localhost:3000/api/puntos-venta
```

---

## 🌐 Usando desde JavaScript/Node.js

```javascript
// Ejemplo con fetch
async function crearFactura() {
  const response = await fetch('http://localhost:3000/api/facturas/consumidor-final', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      items: [
        {
          descripcion: 'Producto de prueba',
          cantidad: 1,
          precioUnitario: 100000,
          alicuotaIVA: 5
        }
      ]
    })
  });
  
  const resultado = await response.json();
  console.log('CAE:', resultado.data.autorizacion.cae);
}
```

---

## 🐍 Usando desde Python

```python
import requests
import json

def crear_factura():
    url = 'http://localhost:3000/api/facturas/consumidor-final'
    
    datos = {
        'items': [
            {
                'descripcion': 'Producto de prueba',
                'cantidad': 1,
                'precioUnitario': 100000,
                'alicuotaIVA': 5
            }
        ]
    }
    
    response = requests.post(url, json=datos)
    resultado = response.json()
    
    print(f"CAE: {resultado['data']['autorizacion']['cae']}")
    
crear_factura()
```

---

## 🔧 Usando desde cURL (PowerShell en Windows)

```powershell
$body = @{
    items = @(
        @{
            descripcion = "Producto de prueba"
            cantidad = 1
            precioUnitario = 100000
            alicuotaIVA = 5
        }
    )
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/api/facturas/consumidor-final" `
    -Method POST `
    -ContentType "application/json" `
    -Body $body
```

---

## ⚠️ Manejo de Errores

Todas las respuestas de error siguen este formato:

```json
{
  "success": false,
  "message": "Error al crear factura",
  "error": "Descripción detallada del error"
}
```

Códigos HTTP comunes:
- `200` = OK
- `201` = Creado exitosamente
- `400` = Datos inválidos
- `404` = No encontrado
- `500` = Error interno del servidor
- `503` = Servicio no disponible

---

## 💡 Consejos

1. **Precios sin IVA**: Todos los `precioUnitario` deben ser SIN IVA. El sistema calcula el IVA automáticamente.

2. **Consumidor Final**: Para Factura B a consumidor final:
   - `tipoDocumento: 99`
   - `numeroDocumento: 0`
   - `condicionIVA: 5`

3. **Testing**: En ambiente de desarrollo, puedes usar el CUIT `20409378472` que no requiere certificados.

4. **Validación**: El sistema valida todos los datos antes de enviar a ARCA, así que recibirás errores descriptivos si algo está mal.

5. **CAE**: Guarda siempre el CAE recibido, es la autorización de ARCA para el comprobante.