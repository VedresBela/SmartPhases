import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as nodemailer from "nodemailer";

admin.initializeApp();
const db = admin.firestore();

// Configure Nodemailer (Use your SMTP settings here)
// For production, use environment variables or Firebase Secret Manager
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.SMTP_USER || "your-email@gmail.com",
    pass: process.env.SMTP_PASS || "your-app-password",
  },
});

// Rate Limiting Helper
async function checkRateLimit(ip: string, action: string, limit: number, windowMs: number): Promise<boolean> {
  const now = Date.now();
  const windowStart = new Date(now - windowMs);
  
  const snapshot = await db.collection("rateLimits")
    .where("ip", "==", ip)
    .where("action", "==", action)
    .where("timestamp", ">=", windowStart)
    .get();

  if (snapshot.size >= limit) {
    return false; // Rate limit exceeded
  }

  // Log the new action
  await db.collection("rateLimits").add({
    ip,
    action,
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
  });

  return true;
}

export const sendCustomVerificationEmail = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Must be logged in.");
  }

  const ip = context.rawRequest.ip || "unknown";
  
  // Max 5 emails per hour per IP
  const isAllowed = await checkRateLimit(ip, "send_verification_email", 5, 60 * 60 * 1000);
  
  if (!isAllowed) {
    throw new functions.https.HttpsError("resource-exhausted", "Túl sok próbálkozás. Kérlek próbáld újra később.");
  }

  const email = data.email;
  const link = data.link; // The action code link generated on the client

  try {
    await transporter.sendMail({
      from: '"SmartPhases Studio" <noreply@smartphases.hu>',
      to: email,
      subject: "Email cím megerősítése - SmartPhases Studio",
      html: `
        <div style="font-family: sans-serif; max-w: 600px; margin: 0 auto;">
          <h2 style="color: #111827;">Üdvözlünk a SmartPhases Stúdióban!</h2>
          <p>Kérlek, erősítsd meg az email címedet az alábbi gombra kattintva:</p>
          <a href="${link}" style="display: inline-block; padding: 12px 24px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 8px; font-weight: bold; margin-top: 16px;">Email cím megerősítése</a>
          <p style="margin-top: 24px; color: #6B7280; font-size: 14px;">Ha nem te regisztráltál, hagyd figyelmen kívül ezt az emailt.</p>
        </div>
      `,
    });
    return { success: true };
  } catch (error) {
    console.error("Error sending email:", error);
    throw new functions.https.HttpsError("internal", "Hiba történt az email küldése során.");
  }
});

// Audit Logging Trigger for new users
export const logUserCreation = functions.auth.user().onCreate(async (user) => {
  await db.collection("auditLogs").add({
    action: "user_registered",
    uid: user.uid,
    email: user.email,
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
  });
});

// Audit Logging Trigger for user deletion
export const logUserDeletion = functions.auth.user().onDelete(async (user) => {
  await db.collection("auditLogs").add({
    action: "user_deleted",
    uid: user.uid,
    email: user.email,
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
  });
});
