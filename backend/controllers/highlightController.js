const Highlight = require('../models/Highlight');
const HighlightMedia = require('../models/HighlightMedia');

exports.createHighlight = async (req, res) => {
  const { userID, title, media } = req.body;

  try {
    const highlightMedia = await HighlightMedia.insertMany(media);

    const mediaId = highlightMedia.map((media) => media._id);

    const highlight = new Highlight({
      userId: userID,
      title,
      media: mediaId,
    });
    await highlight.save();

    res.status(201).json({ message: 'Highlight created successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

exports.editHighlight = async (req, res) => {
  const { highlightID, title, media } = req.body;

  try {
    const mediaNotUploaded = media.filter((media) => !media._id);
    const highlightMedia = await HighlightMedia.insertMany(mediaNotUploaded);

    let mediaId = media.filter((media) => media._id).map((media) => media._id);

    mediaId = mediaId.concat(highlightMedia.map((media) => media._id));

    await Highlight.findByIdAndUpdate(highlightID, {
      title,
      media: mediaId,
    });

    res.status(200).json({ message: 'Highlight updated successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

exports.getHighlights = async (req, res) => {
  const { userid } = req.params;
  const { userID } = req.body;

  try {
    const highlights = await Highlight.find({
      userId: userid,
      visibility: userid === userID ? ['private', 'public'] : 'public',
    }).populate('media');

    res.status(200).json(highlights);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

exports.deleteHighlight = async (req, res) => {
  const { highlightID } = req.params;

  try {
    await Highlight.findByIdAndDelete(highlightID);

    res.status(200).json({ message: 'Highlight deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};
