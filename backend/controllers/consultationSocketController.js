const ConsultationMessage = require('../models/ConsultationMessage');
const User = require('../models/User');

module.exports = (io, socket) => {
  socket.on('consultation:join-room', ({ roomId }) => {
    try {
      socket.join(roomId);
      console.log(`Socket ${socket.id} joined consultation room ${roomId}`);

      io.to(roomId).emit('consultation:joined-room', {
        roomId,
        message: `Socket ${socket.id} joined consultation room ${roomId}`,
      });
    } catch (error) {
      console.error('Error joining consultation room:', error);
      socket.emit('errorMessage', 'Error joining consultation room');
    }
  });

  socket.on('consultation:leave-room', ({ roomId }) => {
    try {
      socket.leave(roomId);
    } catch (error) {
      console.error('Error leaving consultation room:', error);
      socket.emit('errorMessage', 'Error leaving consultation room');
    }
  });

  socket.on(
    'consultation:send-message',
    async ({ senderId, receiverId, content, reply, roomId }) => {
      try {
        const sender = await User.findOne({ _id: senderId }).select(
          '_id userName profileImage'
        );
        const receiver = await User.findOne({ _id: receiverId }).select(
          '_id userName profileImage'
        );

        console.log(senderId, receiverId, content, reply, roomId);

        let replMsg = null;

        if (reply) {
          replMsg = await ConsultationMessage.findOne({ _id: reply });
        }

        const msg = ConsultationMessage({
          sender: sender._id,
          receiver: receiver._id,
          content: content.trim(),
          replyTo: reply,
          roomId,
        });

        await msg.save();
        msg.replyTo = replMsg;

        io.to(roomId).emit('consultation:receive-message', msg);
      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('errorMessage', 'Error sending message');
      }
    }
  );
  socket.on('consultation:set-permit', ({ roomId, permit }) => {
    try {
      socket.to(roomId).emit('consultation:receive-permit', permit);
    } catch (error) {
      console.error('Error sending permit:', error);
      socket.emit('errorMessage', 'Error sending permit');
    }
  });
};
