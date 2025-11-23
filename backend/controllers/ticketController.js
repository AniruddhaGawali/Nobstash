const Ticket = require("../models/Ticket");

exports.raiseTicket = async (req, res) => {
  try {
    const { contact, issue, image } = req.body;
    if (!contact) {
      return res.status(400).json("Contact is required");
    }
    if (!issue) {
      return res.status(400).json("Issue is required");
    }

    const ticket = new Ticket({ contact, issue, image });
    await ticket.save();
    res.status(201).json("Ticket raised successfully");
  } catch (e) {
    res.status(500).json(e.message);
  }
};

exports.getAllTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find().sort({ createdAt: -1 });
    res.status(200).json(tickets);
  } catch (e) {
    res.status(500).json(e.message);
  }
};

exports.changeTicketStatus = async (req, res) => {
  try {
    const { id, status } = req.body;
    if (!id) {
      return res.status(400).json("Ticket id is required");
    }
    if (!status) {
      return res.status(400).json("Status is required");
    }

    const ticket = await Ticket.findById(id);
    if (!ticket) {
      return res.status(404).json("Ticket not found");
    }

    ticket.status = status;
    await ticket.save();
    res.status(200).json("Ticket status changed successfully");
  } catch (e) {
    res.status(500).json(e.message);
  }
};
