const PromotionTemplate = require('../models/PromotionTemplate');

exports.createPromotionTemplate = async (req, res) => {
  try {
    const { consultantID, userID, title, promotions, note } = req.body;

    const newTemplate = new PromotionTemplate({
      ConsultantId: consultantID,
      userId: userID,
      title,
      promotion: promotions,
      note,
    });
    await newTemplate.save();
    res.status(201).json(newTemplate);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

exports.editPromotionTemplate = async (req, res) => {
  try {
    const { promotions, note } = req.body;
    const { id: templeteId } = req.params;
    // console.log(req.body);
    const updatedTemplate = await PromotionTemplate.findByIdAndUpdate(
      templeteId,
      {
        promotion: promotions,
        note,
      },
      { new: true }
    );

    res.status(200).json(updatedTemplate);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

exports.deletePromotionTemplate = async (req, res) => {
  try {
    const { id: templeteId } = req.params;
    // console.log(templeteId);
    await PromotionTemplate.findByIdAndDelete(templeteId);
    res.status(200).json(templeteId);
  } catch (e) {
    console.log(e);
    res.status(500).json(e);
  }
};

exports.getPromotionTemplatesByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    const templates = await PromotionTemplate.find({ userId });
    // console.log(templates);
    res.status(200).json(templates ?? []);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

exports.getPromotionTemplateById = async (req, res) => {
  try {
    const { templateId } = req.params;
    const template = await PromotionTemplate.findById(templateId);
    res.status(200).json(template);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
