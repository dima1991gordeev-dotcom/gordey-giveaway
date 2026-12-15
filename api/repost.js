export async function checkRepost(userId) {
    const token = process.env.VK_SERVICE_TOKEN;
    const post = process.env.VK_CONTEST_POST;
  
    if (!token || !post) {
      throw new Error('Contest not configured');
    }
  
    if (!/^-\d+_\d+$/.test(post)) {
      throw new Error('Invalid contest post');
    }
  
    const [ownerId, postId] = post.split('_');
    let offset = 0;
  
    while (true) {
      const params = new URLSearchParams({
        owner_id: ownerId,
        post_id: postId,
        count: '1000',
        offset: String(offset),
        access_token: token,
        v: '5.199'
      });
  
      const response = await fetch(
        'https://api.vk.com/method/wall.getReposts',
        { method: 'POST', body: params }
      );
  
      const data = await response.json();
  
      if (!response.ok || data.error ||
          !Array.isArray(data.response?.items)) {
        throw new Error('VK repost check failed');
      }
  
      const items = data.response.items;
  
      if (items.some(item =>
        String(item.owner_id) === String(userId)
      )) {
        return true;
      }
  
      offset += items.length;
  
      if (!items.length ||
          offset >= data.response.count) {
        return false;
      }
    }
  }