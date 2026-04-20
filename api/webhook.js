module.exports = (req, res) => {
  if (req.method === 'POST') {
    console.log('Webhook received:', JSON.stringify(req.body, null, 2));
    return res.json({ received: true });
  }
  res.status(405).json({ error: 'Method not allowed' });
};
