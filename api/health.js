module.exports = (req, res) => {
  res.json({ status: 'ok', service: 'csv-to-json-pro', timestamp: new Date().toISOString() });
};
