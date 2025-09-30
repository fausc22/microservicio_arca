# 🧾 Sistema de Facturación Electrónica ARCA

Sistema robusto y modularizado para facturar electrónicamente con ARCA (ex-AFIP) utilizando AfipSDK.

## 📋 Características

✅ **Modular y escalable** - Arquitectura bien organizada y fácil de mantener  
✅ **Microservicio REST** - API completa para integrar desde cualquier aplicación  
✅ **Validación automática** - Valida todos los datos antes de enviar a ARCA  
✅ **Entorno de prueba** - Configurado para testing sin necesidad de certificados propios  
✅ **Múltiples tipos de comprobantes** - Facturas A, B, C, Notas de Crédito y Débito  
✅ **Documentación completa** - Ejemplos y explicaciones detalladas  
✅ **Manejo de errores** - Mensajes claros y descriptivos  

---

## 🚀 Inicio Rápido

### 1. Instalación

```bash
# Clonar o crear el proyecto
npm init -y

# Instalar dependencias
npm install @afipsdk/afip.js express dotenv

# Instalar dependencias de desarrollo
npm install --save-dev nodemon
```

### 2. Configuración

Crear archivo `.env` en la raíz del proyecto:

```env
# Entorno de prueba
NODE_ENV=dev
PORT=3000

# CUIT de prueba de AfipSDK (no requiere certificados)
AFIP_CUIT=20409378472

# Punto de venta por defecto
DEFAULT_PUNTO_VENTA=1

# Datos de tu empresa
EMPRESA_RAZON_SOCIAL=Mi Empresa SA
EMPRESA_DOMICILIO=Av. Ejemplo 1234, Córdoba
EMPRESA_CONDICION_IVA=Responsable Inscripto
```

### 3. Agregar scripts a `package.json`

```json
{
  "type": "module",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "test": "node ejemplos/ejemplo-completo.js"
  }
}
```

### 4. Iniciar el servidor

```bash
npm run dev
```

Verás algo como:

```
╔══════════════════════════════════════════╗
║   CONFIGURACIÓN DE FACTURACIÓN ELECTRÓNICA║
╚══════════════════════════════════════════╝

🚀 Servidor corriendo en puerto 3000
📡 API disponible en: http://localhost:3000/api
🏥 Health check: http://localhost:3000/api/health
```

---

## 📁 Estructura del Proyecto

```
proyecto/
├── config/
│   └── afip.config.js          # Configuración centralizada de ARCA
├── services/
│   ├── afip.service.js         # Servicio de bajo nivel para ARCA
│   └── billing.service.js      # Lógica de negocio de facturación
├── controllers/
│   └── billing.controller.js   # Controladores de la API REST
├── utils/
│   ├── validators.js           # Validación de datos
│   └── formatters.js           # Formateo y transformación
├── types/
│   └── billing.types.js        # Constantes y tipos de ARCA
├── ejemplos/
│   ├── ejemplo-completo.js     # Ejemplos de uso directo
│   └── ejemplo-api-rest.md     # Ejemplos de uso de la API
├── certs/                      # Certificados (NO subir a git)
│   ├── cert.crt               # Tu certificado (opcional en dev)
│   └── private.key            # Tu clave privada (opcional en dev)
├── .env                        # Variables de entorno (NO subir a git)
├── .env.example               # Ejemplo de configuración
├── .gitignore
├── server.js                   # Servidor Express
├── package.json
└── README.md
```

---

## 🎯 Uso del Sistema

### Opción 1: Uso Directo (desde código)

```javascript
import billingService from './services/billing.service.js';
import { ALICUOTAS_IVA } from './types/billing.types.js';

// Crear factura a consumidor final
const items = [
  {
    descripcion: 'Notebook Dell',
    cantidad: 1,
    precioUnitario: 500000,  // $500.000 SIN IVA
    alicuotaIVA: ALICUOTAS_IVA.IVA_21  // 21%
  }
];

const resultado = await billingService.crearFacturaConsumidorFinal(items);

console.log('CAE:', resultado.autorizacion.cae);
console.log('Total:', resultado.importes.total);
```

### Opción 2: API REST (microservicio)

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
      }
    ]
  }'
```

---

## 📝 Ejemplos Completos

### Ejemplo 1: Factura B a Consumidor Final

**El caso más común**: venta a un consumidor final sin CUIT/DNI.

```javascript
const items = [
  {
    descripcion: 'Producto 1',
    cantidad: 2,
    precioUnitario: 100000,  // Precio SIN IVA
    alicuotaIVA: 5          // 5 = 21% (IVA más común)
  }
];

const resultado = await billingService.crearFacturaConsumidorFinal(items);

// Resultado:
// {
//   comprobante: {
//     numero: 1,
//     puntoVenta: 1,
//     tipo: 6,
//     total: 242000
//   },
//   autorizacion: {
//     cae: "72345678901234",
//     fechaVencimiento: "2025-10-10"
//   },
//   importes: {
//     neto: 200000,
//     iva: 42000,
//     total: 242000
//   }
// }
```

### Ejemplo 2: Factura A a Responsable Inscripto

**Para empresas**: Factura A con IVA discriminado.

```javascript
const cuitCliente = '30715555559';

const items = [
  {
    descripcion: 'Servicio de Desarrollo',
    cantidad: 40,
    precioUnitario: 15000,
    alicuotaIVA: 5
  }
];

const resultado = await billingService.crearFacturaResponsableInscripto(
  cuitCliente,
  items
);
```

### Ejemplo 3: Factura con Cliente DNI

```javascript
const datosFactura = {
  tipoComprobante: 6,  // Factura B
  concepto: 1,         // Productos
  cliente: {
    tipoDocumento: 96,           // DNI
    numeroDocumento: '35123456',
    condicionIVA: 5              // Consumidor Final
  },
  items: [
    {
      descripcion: 'Producto',
      cantidad: 1,
      precioUnitario: 50000,
      alicuotaIVA: 5
    }
  ]
};

const resultado = await billingService.crearFactura(datosFactura);
```

### Ejemplo 4: Múltiples Alícuotas de IVA

```javascript
const items = [
  {
    descripcion: 'Libro',
    cantidad: 3,
    precioUnitario: 10000,
    alicuotaIVA: 3  // 0% (libros)
  },
  {
    descripcion: 'Alimento',
    cantidad: 5,
    precioUnitario: 5000,
    alicuotaIVA: 4  // 10.5%
  },
  {
    descripcion: 'Electrónica',
    cantidad: 2,
    precioUnitario: 30000,
    alicuotaIVA: 5  // 21%
  }
];

const resultado = await billingService.crearFacturaConsumidorFinal(items);
```

### Ejemplo 5: Nota de Crédito

```javascript
const datosNota = {
  tipoComprobante: 8,  // Nota de Crédito B
  concepto: 1,
  cliente: {
    tipoDocumento: 99,
    numeroDocumento: 0,
    condicionIVA: 5
  },
  items: [
    {
      descripcion: 'Devolución de Producto',
      cantidad: 1,
      precioUnitario: 50000,
      alicuotaIVA: 5
    }
  ]
};

const resultado = await billingService.crearNotaCredito(datosNota);
```

---

## 🔑 Códigos y Constantes Importantes

### Tipos de Comprobante

| Código | Descripción |
|--------|-------------|
| 1 | Factura A |
| 6 | Factura B |
| 11 | Factura C |
| 3 | Nota de Crédito A |
| 8 | Nota de Crédito B |
| 13 | Nota de Crédito C |
| 2 | Nota de Débito A |
| 7 | Nota de Débito B |
| 12 | Nota de Débito C |

### Conceptos

| Código | Descripción |
|--------|-------------|
| 1 | Productos |
| 2 | Servicios |
| 3 | Productos y Servicios |

### Tipos de Documento

| Código | Descripción |
|--------|-------------|
| 80 | CUIT |
| 86 | CUIL |
| 96 | DNI |
| 99 | Consumidor Final |

### Condiciones frente al IVA

| Código | Descripción |
|--------|-------------|
| 1 | Responsable Inscripto |
| 5 | Consumidor Final |
| 6 | Responsable Monotributo |
| 4 | Exento |

### Alícuotas de IVA

| Código | Porcentaje |
|--------|------------|
| 3 | 0% |
| 4 | 10.5% |
| 5 | 21% (más común) |
| 6 | 27% |
| 8 | 5% |
| 9 | 2.5% |

---

## 🌐 API REST - Endpoints

### Health Check
```
GET /api/health
```

### Crear Facturas
```
POST /api/facturas                           # Método general
POST /api/facturas/consumidor-final          # Simplificado
POST /api/facturas/responsable-inscripto     # Factura A
```

### Notas
```
POST /api/notas-credito
POST /api/notas-debito
```

### Consultas
```
GET /api/facturas/:puntoVenta/:tipo/:numero
GET /api/ultimo-numero/:tipo/:puntoVenta?
```

### Catálogos
```
GET /api/tipos-comprobante
GET /api/alicuotas-iva
GET /api/condiciones-iva
GET /api/tipos-documento
GET /api/puntos-venta
```

Ver más ejemplos en `ejemplos/ejemplo-api-rest.md`

---

## ⚙️ Configuración Avanzada

### Usar tus Propios Certificados

Para usar tu propio CUIT (no el de prueba), necesitas:

1. **Obtener certificado digital** desde ARCA
2. **Colocar archivos** en la carpeta `certs/`:
   - `cert.crt` - Tu certificado
   - `private.key` - Tu clave privada

3. **Configurar `.env`**:
```env
AFIP_CUIT=20123456789  # Tu CUIT
AFIP_CERT_PATH=./certs/cert.crt
AFIP_KEY_PATH=./certs/private.key
```

### Pasar a Producción

1. **Cambiar entorno** en `.env`:
```env
NODE_ENV=prod
```

2. **IMPORTANTE**: En producción DEBES usar tus propios certificados.

3. **Verificar** que todo funcione primero en desarrollo.

---

## 🔍 Validaciones Automáticas

El sistema valida automáticamente:

✅ **Formato de CUIT/DNI** - Verifica dígito verificador  
✅ **Coherencia de importes** - Total = Neto + IVA  
✅ **Fechas** - Dentro del rango permitido (±10 días)  
✅ **Alícuotas de IVA** - Suma correcta de bases e importes  
✅ **Combinaciones válidas** - Tipo de comprobante vs Condición IVA  
✅ **Campos obligatorios** - Ningún dato faltante  

---

## 🐛 Manejo de Errores

Todos los errores tienen un formato claro:

```json
{
  "success": false,
  "message": "Error al crear factura",
  "error": "Descripción detallada del problema"
}
```

**Errores comunes**:

| Error | Causa | Solución |
|-------|-------|----------|
| "CUIT inválido" | Dígito verificador incorrecto | Verifica el CUIT |
| "ImpTotal no coincide" | Suma de importes incorrecta | Revisa los cálculos |
| "Debe incluir array Iva" | Falta detallar alícuotas | Agrega el array Iva |
| "Fecha debe estar dentro de..." | Fecha fuera de rango | Usa fecha actual o ±10 días |

---

## 📚 Documentación Adicional

- **AfipSDK**: https://docs.afipsdk.com/
- **Manual ARCA**: https://www.arca.gob.ar/ws/documentacion/
- **Ejemplos completos**: Ver carpeta `ejemplos/`

---

## 🧪 Testing

### Ejecutar ejemplos de prueba:

```bash
npm test
```

Esto ejecutará `ejemplos/ejemplo-completo.js` con varios casos de uso.

### Datos de Prueba Recomendados:

**Para Factura B (Consumidor Final)**:
```javascript
{
  tipoDocumento: 99,      // Consumidor Final
  numeroDocumento: 0,
  condicionIVA: 5
}
```

**Para Factura A (Responsable Inscripto)**:
```javascript
{
  tipoDocumento: 80,           // CUIT
  numeroDocumento: 30715555559, // CUIT de prueba
  condicionIVA: 1
}
```

**Para Factura B con DNI**:
```javascript
{
  tipoDocumento: 96,      // DNI
  numeroDocumento: 35123456,
  condicionIVA: 5
}
```

---

## 💡 Consejos y Buenas Prácticas

1. **Precios sin IVA**: Siempre ingresa precios SIN IVA. El sistema calcula el IVA automáticamente.

2. **Guarda el CAE**: El CAE es la autorización de ARCA. Guárdalo en tu base de datos junto con la factura.

3. **Punto de venta**: En testing, usa siempre el punto de venta 1.

4. **Validación previa**: El sistema valida antes de enviar, así que los errores son inmediatos.

5. **Logs detallados**: El sistema muestra logs detallados de cada paso. Úsalos para debugging.

6. **Backup de certificados**: Si usas certificados propios, haz backup y NO los subas a git.

---

## 🔒 Seguridad

⚠️ **IMPORTANTE**:

- **NO subas** el archivo `.env` a git
- **NO subas** los certificados a git
- **Agrega** a `.gitignore`:
  ```
  .env
  certs/*.crt
  certs/*.key
  ```

---

## 🆘 Resolución de Problemas

### El servidor no inicia

1. Verifica que instalaste todas las dependencias: `npm install`
2. Revisa el archivo `.env`
3. Verifica que el puerto 3000 esté libre

### Error al crear factura

1. Revisa los logs en consola - el sistema te dice exactamente qué está mal
2. Verifica que los datos estén completos
3. Confirma que los importes sumen correctamente

### No puedo conectar con ARCA

1. Verifica tu conexión a internet
2. En testing, asegúrate de usar el CUIT `20409378472`
3. Verifica que los servicios de ARCA estén operativos: `GET /api/health`

---

## 📞 Soporte

- **Documentación AfipSDK**: https://docs.afipsdk.com/
- **Comunidad AfipSDK**: https://afipsdk.com/
- **ARCA**: https://www.arca.gob.ar/

---

## 📄 Licencia

MIT

---

## ✨ Características del Sistema

Este sistema fue diseñado con las mejores prácticas:

- ✅ **Separación de responsabilidades** - Cada módulo tiene una función clara
- ✅ **Validación exhaustiva** - Evita errores antes de enviar a ARCA
- ✅ **Código documentado** - Comentarios explicativos en cada función
- ✅ **Manejo de errores robusto** - Mensajes claros y útiles
- ✅ **Fácil de extender** - Arquitectura modular
- ✅ **Listo para producción** - Solo cambia el entorno en `.env`

---

¡Listo para facturar! 🚀
Entorno: 🔧 Desarrollo/Testing
CUIT: 20409378472
Punto de Venta: 1
Empresa: Mi Empresa SA
╔══════════════════════════════════════════╗
║  MICROSERVICIO DE FACTURACIÓN ARCA       ║
╚══════════════════════════════════════════╝