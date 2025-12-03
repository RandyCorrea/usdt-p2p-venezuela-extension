# USDT P2P Venezuela - Chrome Extension 🇻🇪

Una extensión profesional de Chrome para monitorear la tasa de cambio del USDT a VES (Bolívares) en tiempo real, utilizando datos directos del mercado P2P de Binance. Diseñada para traders, freelancers y cualquier persona que necesite conocer el valor real del dólar en Venezuela.

![Preview](icons/icon128.svg)

## ✨ Características Principales

*   **📊 Precio Ponderado Inteligente**: A diferencia de otras herramientas que toman el primer precio (a menudo irreal o con límites bajos), esta extensión calcula un promedio ponderado de los anuncios en las posiciones **2 a 6**. Esto filtra precios "gancho" y ofrece una tasa mucho más realista y ejecutable.
*   **🔄 Modos Compra y Venta**: Pestañas separadas para visualizar tanto el precio de compra (cuántos VES necesitas para comprar 1 USDT) como el de venta (cuántos VES recibes al vender 1 USDT).
*   **🧮 Calculadora Bidireccional Integrada**: Convierte instantáneamente entre USD y VES usando la tasa actual seleccionada. Escribe en un campo y el otro se actualizará automáticamente.
*   **⚡ Actualización en Tiempo Real**:
    *   Botón de actualización manual.
    *   Actualización automática en segundo plano cada 5 minutos.
*   **🔔 Badge Informativo**: El icono de la extensión muestra siempre el precio de **Compra** actual, permitiéndote monitorear la tasa sin siquiera abrir la extensión.
*   **🌑 Modo Oscuro Premium**: Interfaz diseñada siguiendo la estética "Dark Mode" de Binance para una experiencia visual cómoda y profesional.
*   **💾 Persistencia de Datos**: Guarda las últimas tasas consultadas para una carga instantánea al abrir la extensión.

## 🚀 Instalación

Como esta extensión no está en la Chrome Web Store (aún), puedes instalarla en "Modo Desarrollador":

1.  **Descarga el código**: Clona este repositorio o descarga el archivo ZIP y descomprímelo.
2.  Abre Google Chrome y ve a `chrome://extensions/`.
3.  Activa el interruptor **"Modo de desarrollador"** en la esquina superior derecha.
4.  Haz clic en el botón **"Cargar descomprimida"** (Load unpacked).
5.  Selecciona la carpeta donde descargaste/descomprimiste este proyecto (la carpeta que contiene el archivo `manifest.json`).
6.  ¡Listo! La extensión aparecerá en tu barra de herramientas.

## 📖 Cómo Funciona

### Algoritmo de Precio
La extensión se conecta a la API pública de Binance P2P (`p2p.binance.com`). Para asegurar que el precio mostrado sea representativo del mercado real:
1.  Obtiene los primeros **6 anuncios** de la libreta de órdenes.
2.  **Descarta el primer anuncio** (posición 1), ya que usualmente corresponde a comerciantes con límites muy bajos o precios promocionales no representativos.
3.  Calcula el promedio matemático de los anuncios en las posiciones **2, 3, 4, 5 y 6**.

### Privacidad y Seguridad
*   **100% Privada**: La extensión no recopila datos personales, no tiene rastreadores y no requiere iniciar sesión en ninguna cuenta.
*   **Código Abierto**: Todo el código es transparente y puede ser auditado en este repositorio.
*   **Conexión Directa**: Las peticiones se hacen directamente desde tu navegador a la API pública de Binance.

## 🛠️ Tecnologías Utilizadas

*   **Manifest V3**: Cumple con los últimos estándares de seguridad y rendimiento de Chrome.
*   **Vanilla JavaScript**: Ligera y rápida, sin frameworks pesados ni dependencias externas.
*   **CSS3 Moderno**: Variables CSS, Flexbox y animaciones para una interfaz fluida.
*   **Chrome Storage API**: Para el almacenamiento local de las tasas.

## 📂 Estructura del Proyecto

```text
.
├── manifest.json      # Configuración principal de la extensión
├── popup.html         # Estructura de la interfaz de usuario
├── popup.css          # Estilos y tema visual
├── popup.js           # Lógica de la interfaz, calculadora y pestañas
├── background.js      # Service worker para actualizaciones en segundo plano
├── icons/             # Iconos de la aplicación (SVG)
└── README.md          # Esta documentación
```

## 🤝 Contribución

¡Las contribuciones son bienvenidas! Si tienes ideas para mejorar la extensión:
1.  Haz un Fork del repositorio.
2.  Crea una rama para tu funcionalidad (`git checkout -b feature/nueva-funcionalidad`).
3.  Haz Commit de tus cambios (`git commit -m 'Agrega nueva funcionalidad'`).
4.  Haz Push a la rama (`git push origin feature/nueva-funcionalidad`).
5.  Abre un Pull Request.

---
Desarrollado con ❤️ para la comunidad P2P de Venezuela.
