const Notification = require('../models/Notification');
const Notify = require('../models/Notify');

const createNotification = async (notification) => {
  try {
    const newNotification = await Notification.create(notification);
    return newNotification;
  } catch (error) {
    console.error('Error creating notification:', error);
    return null;
  }
};

exports.sendNotification = async (io, userId, notification) => {
  const newNotification = await createNotification(notification);
  if (!newNotification) {
    return;
  }

  io.to(userId).emit('receiveNotifications', [newNotification]);
};

exports.sendNotificationToAll = async (io, notification) => {
  const newNotification = await createNotification(notification);
  if (!newNotification) {
    return;
  }

  io.emit('receiveNotifications', [newNotification]);
};

exports.sendNotificationsOfUser = async (io, userId) => {
  try {
    const notifications = await Notification.find({
      $and: [{ userId: userId }, { read: false }],
    }).sort({
      createdAt: -1,
    });

    io.to(userId).emit('receiveNotifications', notifications);

    return notifications;
  } catch (error) {
    console.error('Error getting notifications:', error);
    return [];
  }
};

exports.markNotificationAsRead = async (notificationIds) => {
  try {
    await Notification.updateMany(
      { _id: { $in: notificationIds } },
      { read: true }
    );
  } catch (error) {
    console.error('Error marking notification as read:', error);
  }
};

exports.notificationSocket = (io, socket) => {
  socket.on('joinNotification', (userId) => {
    socket.join(userId);
    // console.log('User joined room: ' + userId);
    this.sendNotificationsOfUser(io, userId);
  });

  socket.on('markNotificationAsRead', (notificationIds) => {
    // console.log('Marking notification as read: ' + notificationIds);
    this.markNotificationAsRead(notificationIds);
  });
};
