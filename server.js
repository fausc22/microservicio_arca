import express from 'express';
import dotenv from 'dotenv';
import afipConfig from './config/afip.config.js';
import billingController from './controllers/billing.controller.js';

// Cargar variables de entorno
dotenv.config();

// Crear aplicación Express
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware de logging
app.use((req, res, next) => {
  console.log(`\n${req.method} ${req.path}`);
  next();
});

// ============================================
// RUTAS DEL API
// ============================================

/**
 * HEALTH CHECK
 * Verificar que el servicio esté operativo
 */
app.get('/api/health', (req, res) => billingController.verificarSalud(req, res));

/**
 * CREAR FACTURA (método general)
 * POST /api/facturas
 * 
 * Body:
 * {
 *   tipoComprobante: 6,
 *   concepto: 1,
 *   cliente: {
 *     tipoDocumento: 99,
 *     numeroDocumento: 0,
 *     condicionIVA: 5
 *   },
 *   items: [
 *     {
 *       descripcion: "Producto 1",
 *       cantidad: 2,
 *       precioUnitario: 100,
 *       alicuotaIVA: 5
 *     }
 *   ]
 * }
 */
app.post('/api/facturas', (req, res) => billingController.crearFactura(req, res));

/**
 * CREAR FACTURA CONSUMIDOR FINAL (método simplificado)
 * POST /api/facturas/consumidor-final
 * 
 * Body:
 * {
 *   items: [
 *     {
 *       descripcion: "Producto 1",
 *       cantidad: 1,
 *       precioUnitario: 100,
 *       alicuotaIVA: 5
 *     }
 *   ]
 * }
 */
app.post('/api/facturas/consumidor-final', (req, res) => 
  billingController.crearFacturaConsumidorFinal(req, res)
);

/**
 * CREAR FACTURA A RESPONSABLE INSCRIPTO
 * POST /api/facturas/responsable-inscripto
 * 
 * Body:
 * {
 *   cuit: "20123456789",
 *   items: [...]
 * }
 */
app.post('/api/facturas/responsable-inscripto', (req, res) => 
  billingController.crearFacturaResponsableInscripto(req, res)
);

/**
 * CREAR NOTA DE CRÉDITO
 * POST /api/notas-credito
 */
app.post('/api/notas-credito', (req, res) => 
  billingController.crearNotaCredito(req, res)
);

/**
 * CONSULTAR FACTURA
 * GET /api/facturas/:puntoVenta/:tipo/:numero
 */
app.get('/api/facturas/:puntoVenta/:tipo/:numero', (req, res) => 
  billingController.consultarFactura(req, res)
);

/**
 * OBTENER ÚLTIMO NÚMERO
 * GET /api/ultimo-numero/:tipo
 * GET /api/ultimo-numero/:tipo/:puntoVenta
 */
app.get('/api/ultimo-numero/:tipo/:puntoVenta?', (req, res) => 
  billingController.obtenerUltimoNumero(req, res)
);

/**
 * OBTENER TIPOS DE COMPROBANTES
 * GET /api/tipos-comprobante
 */
app.get('/api/tipos-comprobante', (req, res) => 
  billingController.obtenerTiposComprobante(req, res)
);

/**
 * OBTENER ALÍCUOTAS DE IVA
 * GET /api/alicuotas-iva
 */
app.get('/api/alicuotas-iva', (req, res) => 
  billingController.obtenerAlicuotasIVA(req, res)
);

/**
 * OBTENER CONDICIONES FRENTE AL IVA
 * GET /api/condiciones-iva
 */
app.get('/api/condiciones-iva', (req, res) => 
  billingController.obtenerCondicionesIVA(req, res)
);

/**
 * OBTENER TIPOS DE DOCUMENTO
 * GET /api/tipos-documento
 */
app.get('/api/tipos-documento', (req, res) => 
  billingController.obtenerTiposDocumento(req, res)
);

/**
 * OBTENER PUNTOS DE VENTA
 * GET /api/puntos-venta
 */
app.get('/api/puntos-venta', (req, res) => 
  billingController.obtenerPuntosVenta(req, res)
);

// ============================================
// MANEJO DE ERRORES
// ============================================

// Ruta no encontrada
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint no encontrado',
    availableEndpoints: [
      'GET /api/health',
      'POST /api/facturas',
      'POST /api/facturas/consumidor-final',
      'POST /api/facturas/responsable-inscripto',
      'POST /api/notas-credito',
      'GET /api/facturas/:puntoVenta/:tipo/:numero',
      'GET /api/ultimo-numero/:tipo/:puntoVenta?',
      'GET /api/tipos-comprobante',
      'GET /api/alicuotas-iva',
      'GET /api/condiciones-iva',
      'GET /api/tipos-documento',
      'GET /api/puntos-venta'
    ]
  });
});

// Manejo global de errores
app.use((err, req, res, next) => {
  console.error('Error no manejado:', err);
  
  res.status(500).json({
    success: false,
    message: 'Error interno del servidor',
    error: err.message
  });
});

// ============================================
// INICIO DEL SERVIDOR
// ============================================

function iniciarServidor() {
  try {
    // Validar configuración
    afipConfig.validate();
    
    // Mostrar información de configuración
    afipConfig.showInfo();
    
    // Iniciar servidor
    app.listen(PORT, () => {
      console.log('╔══════════════════════════════════════════╗');
      console.log('║  MICROSERVICIO DE FACTURACIÓN ARCA       ║');
      console.log('╚══════════════════════════════════════════╝');
      console.log(`\n🚀 Servidor corriendo en puerto ${PORT}`);
      console.log(`📡 API disponible en: http://localhost:${PORT}/api`);
      console.log(`🏥 Health check: http://localhost:${PORT}/api/health\n`);
      console.log('Presiona Ctrl+C para detener el servidor\n');
    });
    
  } catch (error) {
    console.error('❌ Error al iniciar el servidor:', error.message);
    process.exit(1);
  }
}

// Iniciar el servidor
iniciarServidor();

// Manejo de señales de terminación
process.on('SIGTERM', () => {
  console.log('\n🛑 Recibida señal SIGTERM, cerrando servidor...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\n🛑 Recibida señal SIGINT, cerrando servidor...');
  process.exit(0);
});

export default app;