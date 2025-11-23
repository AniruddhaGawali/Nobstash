const AppointmentTemplate = require('../models/AppointmentTemplate');

exports.createAppointmentTemplate = async (req, res) => {
  try {
    const { consultantID, userID, title, description, appointments, note } =
      req.body;

    const newTemplate = new AppointmentTemplate({
      ConsultantId: consultantID,
      userId: userID,
      title,
      description,
      appointment: appointments,
      note,
    });
    await newTemplate.save();
    res.status(201).json(newTemplate);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

exports.editAppointmentTemplate = async (req, res) => {
  try {
    const { description, appointments, note } = req.body;
    const { id: templeteId } = req.params;
    const updatedTemplate = await AppointmentTemplate.findByIdAndUpdate(
      templeteId,
      {
        description,
        appointment: appointments,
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

exports.deleteAppointmentTemplate = async (req, res) => {
  try {
    const { id: templeteId } = req.params;
    await AppointmentTemplate.findByIdAndDelete(templeteId);
    res.status(200).json(templeteId);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

exports.getAppointmentTemplatesByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    const templates = await AppointmentTemplate.find({ userId });
    res.status(200).json(templates ?? []);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

exports.getAppointmentTemplateById = async (req, res) => {
  try {
    const { templateId } = req.params;
    const template = await AppointmentTemplate.findOne({
      _id: templateId,
    });
    res.status(200).json(template);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
