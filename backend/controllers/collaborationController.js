const Collaboration = require("../models/Collaboration.js");
const { validationResult } = require("express-validator");

// Controller to create a new collaboration
exports.createCollaboration = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const {
    Title,
    description,
    budget,
    vacancies,
    tags,
    EndDate,
    location,
    preferences,
    perks,
    questions,
    criteria,
    terms,
    documents,
  } = req.body;
  console.log(req.body);
  try {
    const collaboration = new Collaboration({
      hostID: req.body.userID,
      Title,
      description,
      budget,
      vacancies,
      tags,
      EndDate,
      location,
      preferences,
      perks,
      questions,
      criteria,
      terms,
      documents: Array.isArray(documents) ? documents : [documents],
    });

    await collaboration.save();
    res.status(201).json({ message: "Collaboration created successfully!", collaboration });
  } catch (error) {
    console.error("Error creating collaboration:", error);
    res.status(500).json({ error: "Failed to create collaboration" });
  }
};

// Controller to get all collaborations
exports.getAllCollaborations = async (req, res) => {
  try {
    const collaborations = await Collaboration.find().populate('hostID','_id userName socials userConsultStatus kycStatus followers profileImage').select('-collaborators');
    res.json(collaborations.sort((a,b)=>b.createdAt-a.createdAt));
  } catch (error) {
    console.error("Error fetching collaborations:", error);
    res.status(500).json({ error: "Failed to fetch collaborations" });
  }
};

// Controller to get a specific collaboration by ID
exports.getCollaborationById = async (req, res) => {
  try {
    // console.log(req.params)
    let collaboration = await Collaboration.findById(req.params.id).populate('hostID','_id userName socials userConsultStatus kycStatus followers profileImage');
    collaboration.applied=collaboration.collaborators.length;
    if (collaboration.hostID.toString()!== req.body.userID) {
      collaboration.collaborators=collaboration.collaborators.find(item=> item.userId.toString()===req.body.userID);
    }
    if (!collaboration) {
      return res.status(404).json({ error: "Collaboration not found" });
    }
    res.status(200).json({message:collaboration.applied,collaboration});
  } catch (error) {
    console.error("Error fetching collaboration:", error);
    res.status(500).json({ error: "Failed to fetch collaboration" });
  }
};

exports.getCollaborationPosts = async (req, res) => {
  try {
    // console.log(req.params)
    const collaboration = await Collaboration.find({hostID: req.body.userID}).populate('hostID','_id userName socials userConsultStatus kycStatus followers profileImage');
    console.log(collaboration)
    if (!collaboration) {
      return res.status(404).json({ error: "Collaboration not found" });
    }
    res.json(collaboration.sort((a,b)=>b.createdAt-a.createdAt));
  } catch (error) {
    console.error("Error fetching collaboration:", error);
    res.status(500).json({ error: "Failed to fetch collaboration" });
  }
};

// Controller to update a collaboration
exports.updateCollaboration = async (req, res) => {
  const { title, description, budget, vacancies, tags, endDate, location, preferences, terms, documents } = req.body;

  try {
    const collaboration = await Collaboration.findById(req.params.id);
    if (!collaboration) {
      return res.status(404).json({ error: "Collaboration not found" });
    }

    collaboration.Title = title || collaboration.Title;
    collaboration.description = description || collaboration.description;
    collaboration.budget = budget || collaboration.budget;
    collaboration.vacancies = vacancies || collaboration.vacancies;
    collaboration.tags = tags || collaboration.tags;
    collaboration.EndDate = endDate || collaboration.EndDate;
    collaboration.location = location || collaboration.location;
    collaboration.preferences = preferences || collaboration.preferences;
    collaboration.terms = terms || collaboration.terms;
    collaboration.documents = Array.isArray(documents) ? documents : collaboration.documents;

    await collaboration.save();
    res.json({ message: "Collaboration updated successfully!", collaboration });
  } catch (error) {
    console.error("Error updating collaboration:", error);
    res.status(500).json({ error: "Failed to update collaboration" });
  }
};

// Controller to delete a collaboration
exports.deleteCollaboration = async (req, res) => {
  try {
    const collaboration = await Collaboration.findByIdAndDelete(req.params.id);
    if (!collaboration) {
      return res.status(404).json({ error: "Collaboration not found" });
    }
    res.json({ message: "Collaboration deleted successfully!" });
  } catch (error) {
    console.error("Error deleting collaboration:", error);
    res.status(500).json({ error: "Failed to delete collaboration" });
  }
};

exports.applyCollaboration = async (req, res) => {
  const { userID, ans,links, contact, address, location } = req.body;
  console.log(req.body);

  try {
    const collaboration = await Collaboration.findById(req.params.id);
    if (!collaboration) {
      return res.status(404).json({ error: "Collaboration not found" });
    }
    if(collaboration?.collaborators?.find(item=> item.userId.toString()===req.body.userID)){
      return res.status(404).json({ error: "Already applied for this collaboration" });
    }

    collaboration.collaborators.push({userId: userID, links: links, contact: contact,
       address: address, location: location, status:"applied", questions: ans, updatedAt: Date.now()});

    await collaboration.save();
    res.json({ message: "Collaboration applied successfully!" });
  } catch (error) {
    console.error("Error deleting collaboration:", error);
    res.status(500).json({ error: "Failed to delete collaboration" });
  }
};

exports.applicantsCollaboration = async (req, res) => {
  const { userID } = req.body;

  try {
    const collaboration = await Collaboration.findById(req.params.id)
                                                  .populate({
                                                    path: 'collaborators.userId', // path to the field you're populating
                                                    select: '_id userName socials userConsultStatus kycStatus followers profileImage' // fields to include
                                                  }).exec();
    if (!collaboration) {
      return res.status(404).json({ error: "Collaboration not found" });
    }
    // console.log(collaboration.hostID.toString(),req.body.userID)
    if (collaboration.hostID.toString()!== req.body.userID) {
      return res.status(404).json({ error: "Collaboration not found" });
    }
    console.log(collaboration);
    return res.json(collaboration);
    // res.json({ message: "Collaboration applied successfully!" });
  } catch (error) {
    console.error("Error deleting collaboration:", error);
    res.status(500).json({ error: "Failed to delete collaboration" });
  }
};

exports.ConfirmCollaboration = async (req, res) => {
  const { userID, collaborator, stat } = req.body;
  console.log(req.body);

  try {
    const collaboration = await Collaboration.findById(req.params.id).populate({
      path: 'collaborators.userId', // path to the field you're populating
      select: '_id userName socials userConsultStatus kycStatus followers profileImage' // fields to include
    }).exec();;
    if (!collaboration) {
      return res.status(404).json({ error: "Collaboration not found" });
    }
    if (collaboration.hostID.toString()!== req.body.userID) {
      return res.status(404).json({ error: "Not Authenticated" });
    }
    let collab=collaboration?.collaborators?.find(item=> item?._id.toString()===collaborator);
    console.log(collab,"collab")
    if(collab?.status==="hired"){
      return res.status(404).json({ error: "Already confirmed collaboration" });
    }else {
      collab.status=stat;
    }

    await collaboration.save();
    res.json({collaboration, message: "Collaboration Confirmed" });
  } catch (error) {
    console.error("Error deleting collaboration:", error);
    res.status(500).json({ error: "Failed to delete collaboration" });
  }
};