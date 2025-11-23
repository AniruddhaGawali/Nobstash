const ConsultationMessage = require('../models/ConsultationMessage');
const ConsultationChatPermit = require('../models/ConsultationChatPermits');

exports.getChatHistory = async (req, res) => {
  try {
    const { roomId } = req.params;
    const messages = await ConsultationMessage.find({ roomId }).populate(
      'replyTo'
    );

    res.status(200).json(messages);
  } catch (error) {
    console.error('Error getting chat history:', error);
    res.status(500).json({ error: 'Error getting chat history' });
  }
};

exports.getChatPermits = async (req, res) => {
  try {
    const { roomId } = req.params;

    if (roomId == null || roomId == undefined) {
      res.status(400).json({ error: 'Room ID is required' });
    } else {
      let permit = await ConsultationChatPermit.findOne({
        roomId,
      });

      if (!permit) {
        const user = roomId.split('-');

        permit = ConsultationChatPermit({
          roomId,
          user1: user[1],
          user2: user[2],
        });

        permit = await permit.save();
      }

      res.status(200).json(permit);
    }
  } catch (error) {
    console.error('Error getting chat permits:', error);
    res.status(500).json({ error: 'Error getting chat permits' });
  }
};

exports.changePermitStatus = async (req, res) => {
  try {
    const { roomId, status, userID } = req.body;

    let permit;

    if (status === 'requested') {
      permit = await ConsultationChatPermit.findOneAndUpdate(
        { roomId },
        { $set: { permitStatus: status, requestBy: userID } },
        { new: true } // Returns the updated document
      );
    } else {
      permit = await ConsultationChatPermit.findOneAndUpdate(
        { roomId },
        { $set: { permitStatus: status } },
        { new: true } // Returns the updated document
      );
    }

    res.status(200).json(permit);
  } catch (error) {
    console.error('Error changing permit status:', error);
    res.status(500).json({ error: 'Error changing permit status' });
  }
};

exports.getChatsOfUser = async (req, res) => {
  try {
    const { userID } = req.body;

    const permits = await ConsultationChatPermit.find({
      $or: [{ user1: userID }, { user2: userID }],
    })
      .select('roomId permitStatus user1 user2')
      .populate({
        path: 'user1 user2',
        select: 'userName profileImage', // Adjust this to fetch relevant fields
      });

    // Process the permits to remove the current user and include only the other user
    const filteredPermits = permits.map((permit) => {
      const otherUser =
        permit.user1._id.toString() === userID ? permit.user2 : permit.user1;
      return {
        roomId: permit.roomId,
        permitStatus: permit.permitStatus,
        user: otherUser,
      };
    });

    res.status(200).json(filteredPermits);
  } catch (error) {
    console.error('Error getting chat permits:', error);
    res.status(500).json({ error: 'Error getting chat permits' });
  }
};
