const llmService = require('../services/llmService');

const parseText = async (req, res, next) => {
  try {
    const { text } = req.body;

    if (!text || typeof text !== 'string') {
      return res.status(400).json({ success: false, message: 'text field is required.' });
    }

    const result = await llmService.parseText(text);


    const isSuccessful = result.product_name !== 'Unknown' || result.quantity !== null;

    res.json({
      success: true,
      data: {
        parsed: result,
        input: text,
        warnings: !isSuccessful ? ['Could not confidently extract all fields. Please provide more specific text.'] : [],
      },
    });
  } catch (err) {
    if (err.message.includes('too short')) {
      return res.status(400).json({ success: false, message: err.message });
    }
    next(err);
  }
};

module.exports = { parseText };
