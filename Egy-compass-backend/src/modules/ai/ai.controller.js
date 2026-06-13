const aiService = require('./ai.service');
const AsyncHandler = require('../../utils/AsyncHandler');
const ApiResponse = require('../../utils/ApiResponse');

exports.chat = AsyncHandler(async (req, res) => {
  const { message, history, activeItineraryId } = req.body;

  if (!message) {
    return res.status(400).json(new ApiResponse(400, null, 'Message is required'));
  }

  // history format expected: [{ role: 'user', content: 'hello' }, { role: 'assistant', content: 'hi' }]
  const result = await aiService.chat(message, history || [], req.user?.userId, activeItineraryId);

  res.status(200).json(new ApiResponse(200, result, 'AI Response calculated'));
});
