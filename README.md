# Asistencia App

Aplicación móvil desarrollada en React Native con Expo para el registro y gestión de asistencia laboral. Permite marcar días trabajados (día completo o medio día), visualizar un calendario con festivos chilenos y calcular honorarios líquidos considerando la retención de impuestos vigente.

## Características Principales

- **Registro de Asistencia**:
  - Marca días como "Día completo" o "Medio día".
  - Visualización clara en el calendario con indicadores de color.
  
- **Calendario Inteligente**:
  - **Festivos de Chile**: Integración automática de feriados chilenos utilizando la librería `date-holidays`.
  - **Carga Dinámica**: Los festivos se cargan automáticamente al navegar entre años (pasado y futuro).
  - **Indicadores Visuales**: Los números de los días festivos se muestran en rojo (rojo brillante para el mes actual, rojo oscuro para otros meses).
  - **Detalle de Festivo**: Al seleccionar un día feriado, se muestra el nombre de la festividad.

- **Cálculo de Honorarios**:
  - Calculadora integrada para estimar el pago mensual.
  - Considera la retención de impuestos para boletas de honorarios en Chile (actualizado al 2025: 14.5%).

- **Personalización**:
  - **Modo Oscuro/Claro**: Soporte completo para temas, adaptando colores de fondo, texto y calendario.

- **Reportes**:
  - Funcionalidad para generar y enviar un resumen mensual de asistencia por correo electrónico.

## Estructura del Proyecto

- `src/components/`: Componentes de UI reutilizables (CalendarComponent, AttendanceSelector, etc.).
- `src/screens/`: Pantallas de la aplicación (Home, Attendance, Payment, Email).
- `src/context/`: Gestión de estado global (AttendanceContext, ThemeContext).
- `src/utils/`: Lógica de negocio y utilidades (cálculos, manejo de fechas, festivos).
- `src/navigation/`: Configuración de rutas y navegación.

## Instalación y Ejecución

1. **Clonar el repositorio** (si aplica) o descargar el código.

2. **Instalar dependencias**:
   ```bash
   npm install
   ```
   Esto instalará todas las librerías necesarias, incluyendo `expo`, `react-navigation`, `react-native-calendars` y `date-holidays`.

3. **Iniciar la aplicación**:
   ```bash
   npx expo start
   ```
   - Presiona `a` para abrir en Android Emulator o dispositivo conectado.
   - Escanea el código QR con la app Expo Go en tu dispositivo físico.

## Notas Técnicas

- **Festivos**: Se utiliza `date-holidays` para obtener los feriados de Chile ('CL'). Se ha implementado una lógica personalizada para corregir fechas específicas (ej. Día de los Pueblos Indígenas 2026) y filtrar feriados bancarios.
- **Persistencia**: La asistencia marcada se guarda localmente utilizando `AsyncStorage`.

## Requisitos

- Node.js
- Expo CLI 