const Announcement = require('../models/Announcement');

exports.createAnnouncement = async (req, res) => {
  try {
    const { title, description, image, url } = req.body;
    const newAnnouncement = new Announcement({
      title,
      description,
      image,
      url,
    });
    await newAnnouncement.save();
    res.status(200).json(newAnnouncement);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

exports.getAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ createdAt: -1 });
    res.status(200).json(announcements);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

exports.latestAnnouncement = async (req, res) => {
  try {
    const announcements = await Announcement.find()
      .sort({ createdAt: -1 })
      .limit(1);
    res.status(200).json(announcements);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

exports.deleteAnnouncement = async (req, res) => {
  try {
    const announcementId = req.params.id;
    await Announcement.findByIdAndDelete(announcementId);
    res.status(200).json('Announcement has been deleted...');
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
