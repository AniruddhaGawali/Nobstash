const jwt = require('jsonwebtoken');
require('dotenv').config();

let clients = new Map();
const JWT_SECRET = process.env.JWT_SECRET;

exports.eventsHandler = (req, res) => {
  const token = req.query.token;
  if (!token) {
    res.status(401).send('Authorization token is required');
    return;
  }

  let userId;
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    userId = decoded.id;
  } catch (error) {
    console.error('Token verification error:', error);
    res.status(401).send({ err: 'Invalid token', error });
    return; // Make sure to return after sending the response
  }

  // Ensure userId is a string (considering it could be an ObjectId)
  const userIdStr = userId.toString();

  // console.log('User ID:', userIdStr);

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  clients.set(userIdStr, res);
  // console.log('Client registered:', userIdStr);

  req.on('close', () => {
    clients.delete(userIdStr);
    // console.log('Client disconnected:', userIdStr);
  });
}

exports.sendEvent = (userId, data) => {
  // Ensure userId is a string (considering it could be an ObjectId)
  const userIdStr = userId.toString();
  const client = clients.get(userIdStr);
  // console.log('SendEvent - Client:', userIdStr); // Log the client object

  if (client) {
    client.write(`data: ${JSON.stringify(data)}\n\n`);
  } else {
    console.error(`Client with ID ${userIdStr} not found`);
  }
}
