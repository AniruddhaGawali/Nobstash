const Faq = require('../models/Faq');

// Insert FAQ
const insertFaq = async (req, res) => {
  const { question, answer, position, category } = req.body;

  try {
    const maxPositionFaq = await Faq.findOne({ category }).sort({ position: -1 });
    const maxPosition = maxPositionFaq ? maxPositionFaq.position : 0;

    let adjustedPosition = position;
    if (position > maxPosition + 1) {
      adjustedPosition = maxPosition + 1;
    }

    await Faq.updateMany(
      { position: { $gte: adjustedPosition }, category },
      { $inc: { position: 1 } }
    );

    const newFaq = new Faq({ question, answer, position: adjustedPosition, category });
    await newFaq.save();

    res.status(201).json(newFaq);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete FAQ
const deleteFaq = async (req, res) => {
  const { position, category } = req.body;

  try {
    const faqToDelete = await Faq.findOne({ position, category });
    if (!faqToDelete) {
      return res.status(404).json({ error: 'FAQ not found' });
    }

    await Faq.findByIdAndDelete(faqToDelete._id);

    await Faq.updateMany(
      { position: { $gt: position }, category },
      { $inc: { position: -1 } }
    );

    res.status(200).json({ message: 'FAQ deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Fetch FAQs
const fetchFaqs = async (req, res) => {
  const { category } = req.params;
  try {
    const faqs = await Faq.find({ category }).sort({ position: 1 });
    res.status(200).json(faqs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  insertFaq,
  deleteFaq,
  fetchFaqs
};