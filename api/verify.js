export default async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');
  
    const token = process.env.VK_SERVICE_TOKEN;
    const userId = String(req.query.user_id || '');
  
    if (!token) {
      return res.status(500).json({
        error: 'VK token missing'
      });
    }
  
    if (!/^[1-9]\d{0,14}$/.test(userId)) {
      return res.status(400).json({
        error: 'Valid user_id required'
      });
    }
  
    try {
      const params = new URLSearchParams({
        group_id: 'gordeyvlog',
        user_id: userId,
        access_token: token,
        v: '5.199'
      });
  
      const response = await fetch(
        'https://api.vk.com/method/groups.isMember',
        {
          method: 'POST',
          body: params
        }
      );
  
      const data = await response.json();
  
      if (data.error) {
        return res.status(502).json({
          error: 'VK API error',
          code: data.error.error_code
        });
      }
  
      if (data.response !== 0 && data.response !== 1) {
        return res.status(502).json({
          error: 'Unexpected VK response'
        });
      }
  
      return res.status(200).json({
        status: 'ok',
        subscribed: data.response === 1
      });
    } catch {
      return res.status(502).json({
        error: 'VK connection failed'
      });
    }
  }