# Asistencia App

Aplicación móvil para tomar asistencia con calendario y dos modos de asistencia: día completo y medio día. Incluye cálculo de pago considerando el impuesto de boletas de honorarios en Chile y la funcionalidad para enviar un resumen mensual de asistencia por correo electrónico.

## Estructura principal

- `src/components/`: Componentes reutilizables (Calendario, Selector de Asistencia, Calculadora de Pago, Botón personalizado)
- `src/screens/`: Pantallas principales (Inicio, Asistencia, Cálculo de Pago, Enviar Resumen)
- `src/utils/`: Funciones utilitarias para lógica de asistencia y cálculo de pago
- `src/types/`: Tipos TypeScript para la app
- `src/navigation/`: Navegación entre pantallas

## Instalación

1. Instala dependencias:
   ```bash
   npm install
   expo install @react-navigation/native @react-navigation/stack
   expo install react-native-screens react-native-safe-area-context
   ```
2. Corre la app:
   ```bash
   npm start
   ```

## Notas
- El cálculo de pago considera el impuesto de boleta de honorarios vigente en Chile (2025: 14,5%).
- Estructura lista para expandir funcionalidades. 