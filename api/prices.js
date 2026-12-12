module.exports = async (req, res) => {
  const symbol = req.query.market === 'qqq'
    ? 'QQQ' : '^KS11';

  try {
    const url =
      'https://query1.finance.yahoo.com/v8/finance/chart/'
      + encodeURIComponent(symbol)
      + '?range=3y&interval=1d';

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0'
      }
    });

    if (!response.ok) {
      throw new Error('Data fetch failed');
    }

    const json = await response.json();
    const result = json.chart.result[0];
    const prices = result.indicators.quote[0].close;

    const data = result.timestamp.map((t, i) => ({
      date: new Date(t * 1000)
        .toISOString().slice(0, 10),
      close: prices[i]
    })).filter(x =>
      Number.isFinite(x.close) && x.close > 0
    );

    res.setHeader(
      'Cache-Control',
      'public, s-maxage=900'
    );

    res.status(200).json(data);

  } catch (error) {
    res.status(502).json({
      error: 'Market data unavailable'
    });
  }
};
