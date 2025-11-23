const Consultant = require("../models/Consultant");

exports.createConsultant = async (req, res) => {
  try {
    const { service, documents, agreeToTerms, userID } = req.body;

    if (agreeToTerms != true) {
      return res.status(400).json({
        message: "Please agree to the terms and conditions to proceed",
      });
    }

    const consultant = new Consultant({
      userId: userID,
      service,
      documents,
      agreeToTerms,
    });
    await consultant.save();
    res.status(201).json(consultant);
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: e.message });
  }
};

exports.getConsultantsByUserId = async (req, res) => {
  try {
    const consultants = await Consultant.findOne({
      userId: req.body.userID,
    }).select("-v");
    res.status(200).json(consultants);
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: e.message });
  }
};


exports.getConsultantsById = async (req, res) => {
  try {
    const { id } = req.params;
    const consultant = await Consultant.findById(id);

    res.status(200).json(consultant);
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: e.message });
  }
};

exports.updateConsultantFeesAndResponseTime = async (req, res) => {
  try {
    const consultant = await Consultant.findOne({
      userId: req.body.userID,
    });
    consultant.fees = req.body.fees;
    consultant.responseTime = req.body.responseTime;
    consultant.tags = req.body.tags;
    await consultant.save();
    res.status(200).json(consultant);
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: e.message });
  }
};

exports.updateConsultantStatus = async (req, res) => {
  try {
    // console.log(req.body);

    const consultant = await Consultant.findByIdAndUpdate(req.params.id, {
      status: req.body.status,
      remarks: req.body.remark,
    });
    res.status(200).json(consultant);
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: e.message });
  }
};

exports.getAllConsultants = async (req, res) => {
  try {
    const consultants = await Consultant.find().populate("userId");
    res.status(200).json(consultants);
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: e.message });
  }
};
