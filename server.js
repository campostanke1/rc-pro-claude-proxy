const express = require('express');
const cors = require('cors');
const https = require('https');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Proxy a Claude API
app.post('/api/claude', async (req, res) => {
  try {
    const { messages, model, apiKey, system } = req.body;

    if (!apiKey) {
      return res.status(400).json({ error: 'API key requerida' });
    }

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Mensajes no válidos' });
    }

    const requestBody = JSON.stringify({
      model: model || 'claude-3-5-haiku-20241022',
      max_tokens: 500,
      system: system || 'Eres un asistente útil.',
      messages: messages
    });

    return new Promise((resolve, reject) => {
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
          if (proxyRes.statusCode >= 200 && proxyRes.statusCode < 300) {
            try {
              const parsedData = JSON.parse(responseData);
              const aiMessage = parsedData.content?.[0]?.text || 'No pude procesar tu pregunta.';
              resolve(res.json({ success: true, message: aiMessage }));
            } catch (parseError) {
              resolve(res.status(500).json({ error: 'Error al parsear respuesta de Claude' }));
            }
          } else {
            try {
              const errorData = JSON.parse(responseData);
              resolve(res.status(proxyRes.statusCode).json({
                error: errorData.error?.message || `API error: ${proxyRes.statusCode}`
              }));
            } catch (parseError) {
              resolve(res.status(proxyRes.statusCode).json({
                error: `API error: ${proxyRes.statusCode}`
              }));
            }
          }
        });
      });

      proxyReq.on('error', (error) => {
        resolve(res.status(500).json({ error: `Error en proxy: ${error.message}` }));
      });

      proxyReq.write(requestBody);
      proxyReq.end();
    });

  } catch (error) {
    res.status(500).json({ error: error.message || 'Error desconocido' });
  }
});

app.listen(PORT, () => {
  console.log(`Proxy server running on port ${PORT}`);
});
