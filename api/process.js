const Papa = require('papaparse');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-License-Key');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { csv, options = {} } = req.body || {};

    if (!csv || typeof csv !== 'string') {
      return res.status(400).json({ error: 'CSV data is required' });
    }

    // Parse CSV to JSON
    const parseResult = Papa.parse(csv, {
      header: options.header !== false,
      skipEmptyLines: true,
      delimiter: options.delimiter || '',
      newline: options.newline || '',
      quoteChar: options.quoteChar || '"',
      escapeChar: options.escapeChar || '"',
      transform: (value) => {
        // Try to convert numeric values
        if (/^\d+$/.test(value)) return parseInt(value, 10);
        if (/^\d+\.\d+$/.test(value)) return parseFloat(value);
        // Try to convert boolean values
        if (value === 'true') return true;
        if (value === 'false') return false;
        return value;
      }
    });

    if (parseResult.errors.length > 0) {
      return res.status(400).json({
        error: 'CSV parsing failed',
        details: parseResult.errors
      });
    }

    return res.status(200).json({
      success: true,
      data: parseResult.data,
      meta: {
        rows: parseResult.data.length,
        fields: parseResult.meta.fields || null
      }
    });

  } catch (error) {
    return res.status(500).json({
      error: 'Conversion failed',
      message: error.message
    });
  }
};
