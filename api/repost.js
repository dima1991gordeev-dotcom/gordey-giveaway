export async function checkRepost(userId) {
    const token = process.env.VK_SERVICE_TOKEN;
    const post = process.env.VK_CONTEST_POST;
  
    if (!token || !post || !/^-\d+_\d+$/.test(post)) {
      throw new Error('Contest not configured');
    }
  
    const [ownerId, postId] = post.split('_');
  
    const params = new URLSearchParams({
      owner_id: String(userId),
      count: '100',
      filter: 'owner',
      access_token: token,
      v: '5.199'
    });
  
    const response = await fetch(
      'https://api.vk.com/method/wall.get',
      {
        method: 'POST',
        body: params,
        signal: AbortSignal.timeout(8000)
      }
    );
  
    const data = await response.json();
  
    if (!response.ok || data.error ||
        !Array.isArray(data.response?.items)) {
      throw new Error('VK repost check unavailable');
    }
  
    function matches(item) {
      if (
        String(item.owner_id) === ownerId &&
        String(item.id) === postId
      ) {
        return true;
      }
  
      return Array.isArray(item.copy_history) &&
        item.copy_history.some(matches);
    }
  
    return data.response.items.some(item =>
      String(item.owner_id) === String(userId) &&
      Array.isArray(item.copy_history) &&
      item.copy_history.some(matches)
    );
  }