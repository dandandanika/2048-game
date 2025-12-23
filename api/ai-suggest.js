/**
 * Serverless function to proxy AI requests
 * Handles: DeepSeek API calls securely from backend
 * Solves: CORS issues, keeps API key secret
 */

export default async function handler(req, res) {
  // Only accept POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { board } = req.body;

  // Validate board exists
  if (!board || !Array.isArray(board)) {
    return res.status(400).json({ error: 'Invalid board' });
  }

  try {
    // Format board as readable string
    const boardStr = board.map(row => row.join(' ')).join('\n');

    // Call DeepSeek API from backend (no CORS issues)
    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [{
          role: 'user',
          content: `2048 game board:\n${boardStr}\n\nWhat's the BEST next move? Answer with ONE WORD ONLY: LEFT, RIGHT, UP, or DOWN`
        }],
        max_tokens: 10,
        temperature: 0.3
      })
    });

    const data = await response.json();

    // Check for API errors
    if (data.error) {
      console.error('DeepSeek error:', data.error);
      return res.status(500).json({ 
        error: data.error.message || 'API error' 
      });
    }

    // Return the full response
    res.status(200).json(data);

  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ 
      error: error.message || 'Internal server error' 
    });
  }
}
