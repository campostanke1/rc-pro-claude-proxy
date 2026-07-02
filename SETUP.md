# Desplegar Proxy Server a Render

## Paso 1: Preparar el repositorio

```bash
cd ~/Downloads/rc-pro-hosting/server
git init
git add .
git commit -m "Initial commit"
```

## Paso 2: Crear repositorio en GitHub

1. Ve a https://github.com/new
2. Crea un repositorio llamado `rc-pro-claude-proxy`
3. NO inicialices con README, .gitignore, ni license (ya los tienes locales)

## Paso 3: Push a GitHub

```bash
git remote add origin https://github.com/TU_USUARIO/rc-pro-claude-proxy.git
git branch -M main
git push -u origin main
```

## Paso 4: Desplegar a Render

1. Ve a https://render.com y crea una cuenta (usa GitHub)
2. Click **"New +"** → **"Web Service"**
3. Selecciona **`rc-pro-claude-proxy`** repositorio
4. Configura:
   - **Name**: `rc-pro-claude-proxy`
   - **Environment**: `Node`
   - **Build command**: `npm install`
   - **Start command**: `npm start`
   - **Plan**: Free (gratuito)
5. Click **"Create Web Service"**

## Paso 5: Obtener la URL

Render te dará una URL como:
```
https://rc-pro-claude-proxy.onrender.com
```

## Paso 6: Actualizar el código

En `~/Downloads/rc-pro-hosting/public/index.html`, línea ~2490:

```javascript
const PROXY_URL = 'https://rc-pro-claude-proxy.onrender.com';
```

Si Render te da una URL diferente, **cámbiala allí**.

## Paso 7: Deploy final

```bash
cd ~/Downloads/rc-pro-hosting
firebase deploy --only hosting
```

## Test

Abre https://rc-pro-cotizador.web.app y prueba el Wizard:
1. Click "Wizard" en el menú
2. Pega tu API key de Anthropic
3. Escribe una pregunta

¡Debe funcionar sin errores de CORS!

---

**Nota**: Si ves "Error: Cannot reach proxy server", verifica:
- La URL en index.html es correcta
- El servidor en Render está "Live" (no "Building")
- Espera 30 segundos después de desplegar (Render tarda en iniciar)
