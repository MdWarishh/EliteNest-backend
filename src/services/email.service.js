// src/services/email.service.js
// Nodemailer — contact form email sender

import nodemailer from "nodemailer";

const createTransporter = () =>
  nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT),
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

/**
 * Contact form inquiry email bhejo admin ko
 * @param {object} contactData - Contact model ka document
 */
export const sendContactEmail = async (contactData) => {
  try {
    const transporter = createTransporter();

    await transporter.sendMail({
      from: `"EliteNest Website" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_TO,
      subject: `New Inquiry from ${contactData.name} - EliteNest`,
      html: `
        <h2>New Contact Inquiry</h2>
        <p><b>Name:</b> ${contactData.name}</p>
        <p><b>Email:</b> ${contactData.email}</p>
        <p><b>Phone:</b> ${contactData.phone || "N/A"}</p>
        <p><b>Subject:</b> ${contactData.subject}</p>
        <p><b>Message:</b> ${contactData.message}</p>
        <p><b>Project Type:</b> ${contactData.projectType || "N/A"}</p>
        <p><b>Budget:</b> ${contactData.budget || "N/A"}</p>
      `,
    });
  } catch (err) {
    // Email fail hone pe app crash na ho — sirf log karo
    console.error("Email sending failed:", err.message);
  }
};