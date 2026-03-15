// src/controllers/contact.controller.js

import Contact from "../models/Contact.js";
import { sendContactEmail } from "../services/email.service.js";

// @POST /api/contact — Public
export const submitContact = async (req, res, next) => {
  try {
    const contact = await Contact.create(req.body);
    await sendContactEmail(contact); // Email fail hone pe crash nahi hoga
    res.status(201).json({
      success: true,
      message: "Message sent successfully! We'll contact you soon.",
      data: { id: contact._id },
    });
  } catch (error) {
    next(error);
  }
};

// @GET /api/contact — Admin
export const getContacts = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const filter = status ? { status } : {};
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Contact.countDocuments(filter);
    const contacts = await Contact.find(filter)
      .sort("-createdAt")
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({ success: true, total, data: contacts });
  } catch (error) {
    next(error);
  }
};

// @PUT /api/contact/:id/status — Admin
export const updateContactStatus = async (req, res, next) => {
  try {
    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status, adminNotes: req.body.adminNotes },
      { new: true }
    );

    if (!contact) {
      return res.status(404).json({ success: false, message: "Contact not found" });
    }

    res.status(200).json({ success: true, data: contact });
  } catch (error) {
    next(error);
  }
};