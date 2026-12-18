import nodemailer from 'nodemailer';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import pool from '../config/db.js';

// Login codes live only in memory for 10 minutes. They are sent by email and never returned by the API.
const verificationCodes = new Map();
const MAX_TRIES = 5;

const generateCode = () => String(crypto.randomInt(100000, 1000000));
const cleanEmail = (e) => String(e || '').trim().toLowerCase();
const emailReady = () => Boolean(process.env.COMPANY_EMAIL && process.env.COMPANY_EMAIL_PASSWORD);

async function mailCode(email, code, subject) {
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: { user: process.env.COMPANY_EMAIL, pass: process.env.COMPANY_EMAIL_PASSWORD },
  });
  await transporter.sendMail({
    from: `"Al Kissan Foods" <${process.env.COMPANY_EMAIL}>`,
    to: email,
    subject,
    text: `Your Al Kissan Foods login code is: ${code}\nIt works for 10 minutes. If you did not ask for it, ignore this email.`,
    html: `<p>Your Al Kissan Foods login code is: <strong style="font-size:20px">${code}</strong></p><p>It works for 10 minutes. If you did not ask for it, ignore this email.</p>`,
  });
}

async function issueCode(req, res, subject) {
  const email = cleanEmail(req.body && req.body.email);
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ success: false, message: 'Please enter a correct email address.' });
  }
  if (!emailReady()) {
    return res.status(503).json({ success: false, message: 'Email login is being set up. Please order on WhatsApp 0300-4809083 for now.' });
  }
  const code = generateCode();
  verificationCodes.set(email, { code, tries: 0, expiresAt: Date.now() + 10 * 60 * 1000 });
  try {
    await mailCode(email, code, subject);
    return res.json({ success: true, message: 'Verification code sent' });
  } catch (err) {
    verificationCodes.delete(email);
    console.error('Email sending failed:', err.message);
    return res.status(502).json({ success: false, message: 'Could not send the email right now. Please try again in a few minutes.' });
  }
}

export const sendVerificationCode = (req, res) => issueCode(req, res, 'Your Al Kissan Foods login code');

export const resendCode = (req, res) => issueCode(req, res, 'Your new Al Kissan Foods login code');

export const verifyCode = async (req, res) => {
  try {
    const email = cleanEmail(req.body && req.body.email);
    const code = String((req.body && req.body.code) || '').trim();
    if (!email || !code) {
      return res.status(400).json({ success: false, message: 'Email and verification code are required' });
    }
    const stored = verificationCodes.get(email);
    if (!stored) {
      return res.status(400).json({ success: false, message: 'No code found. Please ask for a new code.' });
    }
    if (Date.now() > stored.expiresAt) {
      verificationCodes.delete(email);
      return res.status(400).json({ success: false, message: 'The code has expired. Please ask for a new code.' });
    }
    if (stored.code !== code) {
      stored.tries += 1;
      if (stored.tries >= MAX_TRIES) {
        verificationCodes.delete(email);
        return res.status(429).json({ success: false, message: 'Too many wrong tries. Please ask for a new code.' });
      }
      return res.status(400).json({ success: false, message: 'Wrong code. Please check and try again.' });
    }
    verificationCodes.delete(email);

    const [users] = await pool.query('SELECT id, email, name, role FROM users WHERE email = ?', [email]);
    let user;
    if (users.length > 0) {
      user = users[0];
    } else {
      const name = email.split('@')[0];
      const [result] = await pool.query('INSERT INTO users (email, name, role) VALUES (?, ?, ?)', [email, name, 'user']);
      user = { id: result.insertId, email, name, role: 'user' };
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, role: user.role, loginMethod: 'email_otp' },
      process.env.JWT_SECRET,
      { expiresIn: '3d' }
    );
    return res.json({ success: true, message: 'Verification successful', token, user });
  } catch (error) {
    console.error('Error verifying code:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to verify code' });
  }
};
