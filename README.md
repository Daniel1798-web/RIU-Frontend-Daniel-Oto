# Heroes App - Para nuestros super huespedes

### Instalación

```bash
git clone https://github.com/Daniel1798-web/RIU-Frontend-Daniel-Oto
cd heroes-app

npm install

npm install -g @angular/cli@20.3.1
```

## Scripts Disponibles

### Desarrollo

```bash
npm start
# o
ng serve

ng serve --port 4300

ng serve --open
```

### Build

```bash
npm run watch

npm run build

```

### Testing

```bash
npm test
# o
ng test

ng test --code-coverage

ng test --watch=false --browsers=ChromeHeadless
```

### Calidad de Código

```bash
npm run lint

npm run format

ng lint --fix
```

## Funcionalidades Principales

### 1. Gestión de Superhéroes

- **Crear**: Formulario con validaciones (nombre requerido, poderes, etc.)
- **Listar**: Vista de tarjetas con información detallada
- **Editar**: Formulario pre-rellenado con datos existentes
- **Eliminar**: Confirmación antes de eliminar

### 2. Búsqueda y Filtrado

- **Búsqueda en tiempo real** por nombre
- **Filtrado** que muestra coincidencias instantáneas
- **Contador** de resultados encontrados

### 3. Modo Administración

- **Toggle** para activar/desactivar edición
- **Controles visuales** que aparecen solo en modo admin
- **Indicadores** de estado del modo actual

### 4. Navegación SPA

```
/heroes           # Lista principal de héroes
/heroes/new       # Crear nuevo héroe
/heroes/:id/edit  # Editar héroe existente
```

## Testing

### Ejecutar Tests

```bash
ng test

ng test --code-coverage

```

## Docker

### Dockerfile incluido para containerización

```bash
docker build -t heroes-app .

docker run -p 4200:4200 heroes-app
```

### Docker Compose (desarrollo)

```bash
docker-compose up

docker-compose up --build
```

## Personalización del Tema

- **Componentes Material** personalizados
- **Responsive design** para todos los dispositivos

## 📱 Compatibilidad

- **Navegadores**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **Dispositivos**: Desktop, Tablet, Mobile
- **Resoluciones**: 320px - 4K

## Despliegue

### Build de Producción

```bash
npm run build
```

### Servidor de Archivos Estáticos

```bash
serve -s dist/heroes-app

http-server dist/heroes-app
```

## Scripts Útiles

```bash
ng generate component features/heroes/components/new-component

ng generate service core/services/new-service

ng generate directive shared/directives/new-directive

ng build --stats-json
npx webpack-bundle-analyzer dist/heroes-app/stats.json
```

## Notas de Desarrollo

### Convenciones de Código

- **TypeScript Strict Mode** activado
- **ESLint + Prettier** para formateo consistente
- **Conventional Commits** para mensajes de commit
- **Signals** para estado reactivo
- **Standalone Components** para mejor tree-shaking

### Patrones Implementados

- **Repository Pattern** para manejo de datos
- **Observer Pattern** para comunicación de componentes
- **Facade Pattern** para servicios complejos
- **Strategy Pattern** para validaciones

---

**Desarrollado con Angular 20**
