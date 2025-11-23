const Charges = require("../models/Charges");

exports.getCharge = async (req, res) => {
  try {
    const type = req.params.type;
    
    // Find the charge by type
    const charge = await Charges.findOne({ type: type });

    if (!charge) {
      return res.status(404).json({ message: 'Charge not found' });
    }

    res.json(charge);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

exports.getChargesAdmin = async (req, res) => {
  try {
    const charges = await Charges.find({});
    res.status(200).json(charges);
  } catch (error) {
    console.error("Error fetching charges:", error);
    res.status(500).json({ error: "Failed to fetch charges" });
  }
};

exports.updateChargesAdmin = async (req, res) => {
  try {
    const { charges } = req.body;
    for (const type in charges) {
      await Charges.updateOne({ type }, { charge: charges[type] });
    }
    res.status(200).json({ message: "Charges updated successfully" });
  } catch (error) {
    console.error("Error updating charges:", error);
    res.status(500).json({ error: "Failed to update charges" });
  }
};
