import { NextResponse } from "next/server";
import { Resend } from "resend";

const SEND_FAILED =
  "Your message didn't send. Try again, or email me directly.";
const LIMITS = { name: 100, email: 254, message: 5000 };

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Hidden field that people never see, so only bots fill it in.
    // They get a success response and nothing is sent.
    if (body?.website) return NextResponse.json({ success: true });

    const [name, email, message] = [body?.name, body?.email, body?.message].map(
      (value) => (typeof value === "string" ? value.trim() : "")
    );

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Please fill in your name, email and message." },
        { status: 400 }
      );
    }

    if (
      name.length > LIMITS.name ||
      email.length > LIMITS.email ||
      message.length > LIMITS.message
    ) {
      return NextResponse.json(
        { error: "That's too long. Keep the message under 5,000 characters." },
        { status: 400 }
      );
    }

    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "That email address doesn't look right." },
        { status: 400 }
      );
    }

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message).replace(/\n/g, "<br>");

    // Created here so a missing key fails this request, not the whole build
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: "Contact Form <onboarding@resend.dev>",
      to: ["rushikeshkhillari10@gmail.com"],
      replyTo: email,
      subject: `Contact form submission from ${name.replace(/\s+/g, " ")}`,
      html: `
        <h3>New Contact Form Submission</h3>
        <p><strong>Name:</strong> ${safeName}</p>
        <p><strong>Email:</strong> ${safeEmail}</p>
        <p><strong>Message:</strong> ${safeMessage}</p>
      `,
    });

    if (error) {
      console.error("Resend rejected the contact email:", error);
      return NextResponse.json({ error: SEND_FAILED }, { status: 502 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Contact form failed:", error);
    return NextResponse.json({ error: SEND_FAILED }, { status: 500 });
  }
}
