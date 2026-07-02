# RC-PRO Claude API Proxy

Servidor proxy para hacer llamadas a Claude API evitando problemas de CORS.

## Desarrollo local

```bash
npm install
npm start
```

Servidor estará en `http://localhost:3000`

## Desplegar a Render

1. Ve a https://render.com
2. Crea una cuenta (usa GitHub)
3. Click "New +" → "Web Service"
4. Selecciona este repositorio (o conecta GitHub)
5. Configura:
   - **Name**: rc-pro-claude-proxy
   - **Runtime**: Node
   - **Build command**: `npm install`
   - **Start command**: `npm start`
   - **Plan**: Free
6. Click "Create Web Service"

Render te dará una URL como: `https://rc-pro-claude-proxy.onrender.com`

## Uso

Haz POST a `/api/claude` con:

```json
{
  "messages": [{"role": "user", "content": "Hola"}],
  "model": "claude-3-5-haiku-20241022",
  "apiKey": "tu-api-key",
  "system": "Eres un asistente útil"
}
```

Respuesta:

```json
{
  "success": true,
  "message": "Respuesta del Claude"
}
```
