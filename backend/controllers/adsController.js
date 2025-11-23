const AdsBanner = require('../models/AdsBanner');
const AdsAnalytics = require('../models/AdsAnalytics');

exports.createAdsBanner = async (req, res) => {
  try {
    const { title, description, image, url } = req.body;
    const newAdsBanner = new AdsBanner({ title, description, image, url });
    await newAdsBanner.save();
    AdsAnalytics.create({ adId: newAdsBanner._id });
    res.status(200).json(newAdsBanner);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

exports.latestAdsBanner = async (req, res) => {
  try {
    const adsBanners = await AdsBanner.find().sort({ createdAt: -1 }).limit(1);

    const adsAnalytics = await AdsAnalytics.findOne({
      adId: adsBanners[0]._id,
    });

    if (req.body.userID) {
      const user = adsAnalytics.views.find(
        (view) => view.userId.toString() === req.body.userID
      );
      adsAnalytics.views.push({ userId: req.body.userID });

      if (!user) {
        adsAnalytics.uniqueViews.push(req.body.userID);
      }
    } else {
      const adsAnalytics = await AdsAnalytics.findOne({
        adId: adsBanners[0]._id,
      });
      adsAnalytics.unauthorizedViews.push(Date.now());
    }

    await adsAnalytics.save();
    res.status(200).json(adsBanners);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

exports.secondLatestAdsBanner = async (req, res) => {
  try {
    const adsBanners = await AdsBanner.find().sort({ createdAt: -1 }).limit(2);
    // console.log("adsModel");
    //console.log(adsBanners);
    res.status(200).json(adsBanners);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

exports.getAdsBanners = async (req, res) => {
  try {
    const adsBanners = await AdsBanner.find().sort({ createdAt: -1 });
    res.status(200).json(adsBanners);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

exports.deleteAdsBanner = async (req, res) => {
  try {
    const adsBannerId = req.params.id;
    await AdsBanner.findByIdAndDelete(adsBannerId);
    res.status(200).json('Ads Banner has been deleted...');
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
