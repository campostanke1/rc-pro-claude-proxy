const express = require('express');
const cors = require('cors');
const https = require('https');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/claude', (req, res) => {
  const { messages, model, apiKey, system } = req.body;

  if (!apiKey) {
    return res.status(400).json({ error: 'API key requerida' });
  }

  console.log('System prompt recibido:', system ? 'Sí (length: ' + system.length + ')' : 'No');

  const requestBody = JSON.stringify({
    model: model || 'claude-3-5-haiku-20241022',
    max_tokens: 500,
    system: system || 'Eres un asistente útil.',
    messages: messages
  });

  const options = {
    hostname: 'api.anthropic.com',
    path: '/v1/messages',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'Content-Length': Buffer.byteLength(requestBody)
    }
  };

  const proxyReq = https.request(options, (proxyRes) => {
    let responseData = '';

    proxyRes.on('data', (chunk) => {
      responseData += chunk;
    });

    proxyRes.on('end', () => {
      try {
        const parsedData = JSON.parse(responseData);

        if (proxyRes.statusCode >= 200 && proxyRes.statusCode < 300) {
          const aiMessage = parsedData.content?.[0]?.text || 'No pude procesar tu pregunta.';
          res.json({ success: true, message: aiMessage });
        } else {
          const errorMsg = parsedData.error?.message || `API error: ${proxyRes.statusCode}`;
          res.status(proxyRes.statusCode).json({ error: errorMsg });
        }
      } catch (parseError) {
        res.status(500).json({ error: 'Error al parsear respuesta de Claude' });
      }
    });
  });

  proxyReq.on('error', (error) => {
    res.status(500).json({ error: `Error en proxy: ${error.message}` });
  });

  proxyReq.write(requestBody);
  proxyReq.end();
});

app.listen(PORT, () => {
  console.log(`Proxy server running on port ${PORT}`);
});
