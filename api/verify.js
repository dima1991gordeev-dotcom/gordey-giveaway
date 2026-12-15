export default function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');
  
    return res.status(200).json({
      status: 'ok',
      server: true,
      configured: Boolean(
        process.env.VK_APP_SECRET &&
        process.env.VK_SERVICE_TOKEN
      )
    });
  }
  