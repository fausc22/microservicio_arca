/**
 * EJEMPLO COMPLETO DE USO DEL SISTEMA DE FACTURACIÓN
 * 
 * Este archivo muestra cómo usar el sistema de facturación
 * tanto directamente como mediante la API REST
 */

// ⚠️ IMPORTANTE: Cargar variables de entorno PRIMERO
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Obtener el directorio actual
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cargar .env desde la raíz del proyecto (un nivel arriba)
dotenv.config({ path: path.join(__dirname, '..', '.env') });

import billingService from '../services/billing.service.js';
import { TIPOS_COMPROBANTE, ALICUOTAS_IVA, CONDICIONES_IVA, TIPOS_DOCUMENTO } from '../types/billing.types.js';

console.log('╔══════════════════════════════════════════════════════╗');
console.log('║     EJEMPLOS DE FACTURACIÓN ELECTRÓNICA ARCA         ║');
console.log('╚══════════════════════════════════════════════════════╝\n');

// ============================================
// EJEMPLO 1: FACTURA B A CONSUMIDOR FINAL
// ============================================
async function ejemploFacturaConsumidorFinal() {
  console.log('\n📝 EJEMPLO 1: Factura B a Consumidor Final\n');
  console.log('═'.repeat(50));
  
  try {
    // Items que vamos a facturar
    const items = [
      {
        descripcion: 'Notebook Dell Inspiron 15',
        cantidad: 1,
        precioUnitario: 500000,  // $500.000 SIN IVA
        alicuotaIVA: ALICUOTAS_IVA.IVA_21  // 21% de IVA
      },
      {
        descripcion: 'Mouse Logitech MX Master',
        cantidad: 2,
        precioUnitario: 25000,  // $25.000 SIN IVA c/u
        alicuotaIVA: ALICUOTAS_IVA.IVA_21
      }
    ];
    
    // Crear la factura usando el método simplificado
    const resultado = await billingService.crearFacturaConsumidorFinal(items);
    
    console.log('\n✅ FACTURA CREADA EXITOSAMENTE\n');
    console.log('📄 Número de Comprobante:', `${resultado.comprobante.puntoVenta.toString().padStart(4, '0')}-${resultado.comprobante.numero.toString().padStart(8, '0')}`);
    console.log('🔑 CAE:', resultado.autorizacion.cae);
    console.log('📅 Vencimiento CAE:', resultado.autorizacion.fechaVencimiento);
    console.log('💰 Total:', `$${resultado.importes.total}`);
    
    return resultado;
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// ============================================
// EJEMPLO 2: FACTURA A A RESPONSABLE INSCRIPTO
// ============================================
async function ejemploFacturaResponsableInscripto() {
  console.log('\n📝 EJEMPLO 2: Factura A a Responsable Inscripto\n');
  console.log('═'.repeat(50));
  
  try {
    const items = [
      {
        descripcion: 'Servicio de Desarrollo Web',
        cantidad: 40,  // 40 horas
        precioUnitario: 15000,  // $15.000 por hora SIN IVA
        alicuotaIVA: ALICUOTAS_IVA.IVA_21
      },
      {
        descripcion: 'Hosting y Dominio',
        cantidad: 1,
        precioUnitario: 50000,  // $50.000 SIN IVA
        alicuotaIVA: ALICUOTAS_IVA.IVA_21
      }
    ];
    
    // CUIT del cliente (responsable inscripto)
    const cuitCliente = '30715555559';  // CUIT de ejemplo - CAMBIAR por uno real
    
    const resultado = await billingService.crearFacturaResponsableInscripto(
      cuitCliente,
      items
    );
    
    console.log('\n✅ FACTURA A CREADA EXITOSAMENTE\n');
    console.log('📄 Número de Comprobante:', `${resultado.comprobante.puntoVenta.toString().padStart(4, '0')}-${resultado.comprobante.numero.toString().padStart(8, '0')}`);
    console.log('🔑 CAE:', resultado.autorizacion.cae);
    console.log('💰 Total:', `$${resultado.importes.total}`);
    console.log('💵 Neto:', `$${resultado.importes.neto}`);
    console.log('💸 IVA:', `$${resultado.importes.iva}`);
    
    return resultado;
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// ============================================
// EJEMPLO 3: FACTURA B A MONOTRIBUTISTA
// ============================================
async function ejemploFacturaMonotributista() {
  console.log('\n📝 EJEMPLO 3: Factura B a Monotributista\n');
  console.log('═'.repeat(50));
  
  try {
    const items = [
      {
        descripcion: 'Diseño de Logo',
        cantidad: 1,
        precioUnitario: 80000,  // $80.000 SIN IVA
        alicuotaIVA: ALICUOTAS_IVA.IVA_21
      }
    ];
    
    // CUIT del monotributista
    const cuitMonotributista = '20123456789';  // CUIT de ejemplo - CAMBIAR
    
    const resultado = await billingService.crearFacturaMonotributista(
      cuitMonotributista,
      items
    );
    
    console.log('\n✅ FACTURA B CREADA EXITOSAMENTE\n');
    console.log('📄 Número de Comprobante:', `${resultado.comprobante.puntoVenta.toString().padStart(4, '0')}-${resultado.comprobante.numero.toString().padStart(8, '0')}`);
    console.log('🔑 CAE:', resultado.autorizacion.cae);
    console.log('💰 Total:', `$${resultado.importes.total}`);
    
    return resultado;
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// ============================================
// EJEMPLO 4: FACTURA CON MÚLTIPLES ALÍCUOTAS DE IVA
// ============================================
async function ejemploMultiplesAlicuotas() {
  console.log('\n📝 EJEMPLO 4: Factura con múltiples alícuotas de IVA\n');
  console.log('═'.repeat(50));
  
  try {
    const items = [
      {
        descripcion: 'Libro (IVA 0%)',
        cantidad: 3,
        precioUnitario: 10000,
        alicuotaIVA: ALICUOTAS_IVA.IVA_0  // Libros tienen IVA 0%
      },
      {
        descripcion: 'Alimentos (IVA 10.5%)',
        cantidad: 5,
        precioUnitario: 5000,
        alicuotaIVA: ALICUOTAS_IVA.IVA_10_5  // Algunos alimentos
      },
      {
        descripcion: 'Electrónica (IVA 21%)',
        cantidad: 2,
        precioUnitario: 30000,
        alicuotaIVA: ALICUOTAS_IVA.IVA_21  // IVA general
      }
    ];
    
    const resultado = await billingService.crearFacturaConsumidorFinal(items);
    
    console.log('\n✅ FACTURA CON MÚLTIPLES ALÍCUOTAS CREADA\n');
    console.log('📄 Número de Comprobante:', `${resultado.comprobante.puntoVenta.toString().padStart(4, '0')}-${resultado.comprobante.numero.toString().padStart(8, '0')}`);
    console.log('🔑 CAE:', resultado.autorizacion.cae);
    console.log('💰 Total:', `$${resultado.importes.total}`);
    console.log('\nDetalle de alícuotas aplicadas:');
    resultado.datosARCA.Iva.forEach(alicuota => {
      console.log(`  - Base: $${alicuota.BaseImp}, IVA: $${alicuota.Importe}`);
    });
    
    return resultado;
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// ============================================
// EJEMPLO 5: FACTURA COMPLETA CON TODOS LOS PARÁMETROS
// ============================================
async function ejemploFacturaCompleta() {
  console.log('\n📝 EJEMPLO 5: Factura completa con todos los parámetros\n');
  console.log('═'.repeat(50));
  
  try {
    // Estructura completa de una factura
    const datosFactura = {
      // Tipo de comprobante (6 = Factura B)
      tipoComprobante: TIPOS_COMPROBANTE.FACTURA_B,
      
      // Concepto: 1=Productos, 2=Servicios, 3=Productos y Servicios
      concepto: 1,
      
      // Punto de venta (opcional, usa el configurado por defecto)
      puntoVenta: 1,
      
      // Datos del cliente
      cliente: {
        tipoDocumento: TIPOS_DOCUMENTO.DNI,
        numeroDocumento: '35123456',  // DNI de ejemplo - CAMBIAR
        condicionIVA: CONDICIONES_IVA.CONSUMIDOR_FINAL
      },
      
      // Items de la factura
      items: [
        {
          descripcion: 'Producto Premium',
          cantidad: 3,
          precioUnitario: 45000,  // Precio SIN IVA
          alicuotaIVA: ALICUOTAS_IVA.IVA_21
        },
        {
          descripcion: 'Servicio de Instalación',
          cantidad: 1,
          precioUnitario: 20000,
          alicuotaIVA: ALICUOTAS_IVA.IVA_21
        }
      ],
      
      // Moneda (opcional, por defecto 'PES')
      moneda: 'PES',
      
      // Cotización de la moneda (opcional, por defecto 1)
      cotizacionMoneda: 1
    };
    
    const resultado = await billingService.crearFactura(datosFactura);
    
    console.log('\n✅ FACTURA COMPLETA CREADA EXITOSAMENTE\n');
    console.log('📄 Número de Comprobante:', `${resultado.comprobante.puntoVenta.toString().padStart(4, '0')}-${resultado.comprobante.numero.toString().padStart(8, '0')}`);
    console.log('🔑 CAE:', resultado.autorizacion.cae);
    console.log('📅 Vencimiento CAE:', resultado.autorizacion.fechaVencimiento);
    console.log('💰 Totales:');
    console.log(`  - Neto: $${resultado.importes.neto}`);
    console.log(`  - IVA: $${resultado.importes.iva}`);
    console.log(`  - TOTAL: $${resultado.importes.total}`);
    
    return resultado;
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// ============================================
// EJEMPLO 6: NOTA DE CRÉDITO
// ============================================
async function ejemploNotaCredito() {
  console.log('\n📝 EJEMPLO 6: Nota de Crédito\n');
  console.log('═'.repeat(50));
  
  try {
    // Las notas de crédito se crean igual que las facturas
    // pero con tipo de comprobante diferente
    const datosNota = {
      tipoComprobante: TIPOS_COMPROBANTE.NOTA_CREDITO_B,  // Nota de Crédito B
      concepto: 1,
      cliente: {
        tipoDocumento: TIPOS_DOCUMENTO.CONSUMIDOR_FINAL,
        numeroDocumento: 0,
        condicionIVA: CONDICIONES_IVA.CONSUMIDOR_FINAL
      },
      items: [
        {
          descripcion: 'Devolución de Producto',
          cantidad: 1,
          precioUnitario: 50000,
          alicuotaIVA: ALICUOTAS_IVA.IVA_21
        }
      ]
    };
    
    const resultado = await billingService.crearNotaCredito(datosNota);
    
    console.log('\n✅ NOTA DE CRÉDITO CREADA EXITOSAMENTE\n');
    console.log('📄 Número de Comprobante:', `${resultado.comprobante.puntoVenta.toString().padStart(4, '0')}-${resultado.comprobante.numero.toString().padStart(8, '0')}`);
    console.log('🔑 CAE:', resultado.autorizacion.cae);
    console.log('💰 Total:', `$${resultado.importes.total}`);
    
    return resultado;
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// ============================================
// EJECUTAR EJEMPLOS
// ============================================
async function ejecutarEjemplos() {
  try {
    // Verificar que el servicio esté funcionando
    console.log('🔍 Verificando conexión con ARCA...\n');
    const salud = await billingService.verificarSalud();
    
    if (salud.estado !== 'OK') {
      console.error('❌ El servicio no está disponible');
      return;
    }
    
    console.log('✅ Conexión con ARCA establecida\n');
    console.log('═'.repeat(50));
    
    // Ejecutar ejemplos uno por uno
    // Descomenta el que quieras probar:
    
    await ejemploFacturaConsumidorFinal();
    // await ejemploFacturaResponsableInscripto();
    // await ejemploFacturaMonotributista();
    // await ejemploMultiplesAlicuotas();
    // await ejemploFacturaCompleta();
    // await ejemploNotaCredito();
    
    console.log('\n═'.repeat(50));
    console.log('\n✅ Ejemplos completados\n');
    
  } catch (error) {
    console.error('❌ Error general:', error.message);
  }
}

// Ejecutar si se corre directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  ejecutarEjemplos();
}

export {
  ejemploFacturaConsumidorFinal,
  ejemploFacturaResponsableInscripto,
  ejemploFacturaMonotributista,
  ejemploMultiplesAlicuotas,
  ejemploFacturaCompleta,
  ejemploNotaCredito
};