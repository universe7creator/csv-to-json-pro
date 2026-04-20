module.exports = (req, res) => {
  if (req.method === 'POST') {
    const { csv, options = {} } = req.body || {};
    if (!csv) return res.status(400).json({ error: 'CSV data required' });
    
    try {
      const lines = csv.trim().split('\n');
      if (lines.length < 2) return res.json({ data: [] });
      
      const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, ''));
      const result = [];
      
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim().replace(/^["']|["']$/g, ''));
        const obj = {};
        headers.forEach((header, idx) => {
          let val = values[idx] || '';
          if (options.smartTypes) {
            if (/^-?\d+\.?\d*$/.test(val)) val = parseFloat(val);
            else if (val === 'true') val = true;
            else if (val === 'false') val = false;
            else if (/^\d{4}-\d{2}-\d{2}/.test(val)) {
              const d = new Date(val);
              if (!isNaN(d)) val = d.toISOString();
            }
          }
          obj[header] = val;
        });
        result.push(obj);
      }
      
      return res.json({ data: result, count: result.length });
    } catch (e) {
      return res.status(400).json({ error: 'Invalid CSV format' });
    }
  }
  res.status(405).json({ error: 'Method not allowed' });
};
