"use server";

import { Resend } from "resend";
import { createAdminClient } from "@/utils/supabase/admin";

const resend = {
  emails: {
    send: async (
      ...args: Parameters<Resend["emails"]["send"]>
    ): Promise<ReturnType<Resend["emails"]["send"]>> => {
      const apiKey = process.env.RESEND_API_KEY?.trim();
      if (!apiKey) {
        return {
          data: null,
          error: {
            message: "RESEND_API_KEY is not configured.",
            name: "missing_api_key",
            statusCode: null,
          },
        } as unknown as ReturnType<Resend["emails"]["send"]>;
      }
      return new Resend(apiKey).emails.send(...args);
    },
  },
};
const adminEmail =
  process.env.NEXT_PUBLIC_ADMIN_EMAIL || "info@alkahafacademy.com";

function generateEmailHtml(
  title: string,
  details: { label: string; value: string }[],
  footer?: string,
) {
  const rows = details
    .map(
      (detail) => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #edf2f7; color: #4a5568; font-weight: 600; width: 35%;">${detail.label}</td>
      <td style="padding: 12px; border-bottom: 1px solid #edf2f7; color: #2d3748;">${detail.value || "N/A"}</td>
    </tr>
  `,
    )
    .join("");

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
      </head>
      <body style="background-color: #f7fafc; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 40px 0;">
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
          <tr>
            <td align="center">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="600" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05); border: 1px solid #e2e8f0;">
                <!-- Header -->
                <tr>
                  <td style="background-color: #7c2d12; padding: 30px; text-align: center;">
                    <h1 style="color: #ffffff; margin: 0; font-size: 24px;">Al Kahaf Academy</h1>
                  </td>
                </tr>
                <!-- Body -->
                <tr>
                  <td style="padding: 40px;">
                    <h2 style="color: #1a202c; margin-top: 0; margin-bottom: 24px; border-bottom: 2px solid #7c2d12; padding-bottom: 10px; display: inline-block;">${title}</h2>
                    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="border-collapse: collapse;">
                      ${rows}
                    </table>
                  </td>
                </tr>
                <!-- Footer -->
                <tr>
                  <td style="background-color: #f8fafc; padding: 20px; text-align: center; color: #718096; font-size: 14px;">
                    ${footer || "This is an automated notification from Al Kahaf Academy Website."}
                  </td>
                </tr>
              </table>
              <div style="margin-top: 20px; text-align: center; color: #a0aec0; font-size: 12px;">
                &copy; ${new Date().getFullYear()} Al Kahaf Academy. All rights reserved.
              </div>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
}

export async function sendEnrollmentEmail(formData: FormData) {
  const studentName = formData.get("studentName") as string;
  const parentName = formData.get("parentName") as string;
  const email = (formData.get("email") as string) || "N/A";
  const phone = formData.get("phone") as string;
  const age = formData.get("age") as string;
  const gender = formData.get("gender") as string;
  const country = (formData.get("country") as string) || "";
  const city = (formData.get("city") as string) || "";
  const locationCombined = country
    ? city
      ? `${city}, ${country}`
      : country
    : city;
  const program = formData.get("program") as string;
  const learningMode = formData.get("learningMode") as string;
  const preferredDays = formData.get("preferredDays") as string;
  const preferredTime = formData.get("preferredTime") as string;
  const message = formData.get("message") as string;

  console.log("--- NEW ENROLLMENT ATTEMPT ---");
  console.log("Student:", studentName);
  console.log("Parent:", parentName);
  console.log("Phone:", phone);
  console.log("Country:", country);
  console.log("Program:", program);

  try {
    // 1. Save to Supabase
    const supabase = await createAdminClient();
    const tableName =
      learningMode === "online" ? "online_enrollments" : "physical_enrollments";

    const { error: dbError } = await supabase.from(tableName).insert([
      {
        student_name: studentName,
        parent_name: parentName,
        email,
        phone,
        age: parseInt(age) || null,
        gender,
        city: locationCombined,
        program,
        preferred_days: preferredDays,
        preferred_time: preferredTime,
        message,
        status: "pending",
      },
    ]);

    if (dbError) {
      console.warn("Database notice (enrollment):", dbError.message);
    } else {
      console.log("Successfully saved to Supabase (" + tableName + ")");
    }

    // 2. Send Email via Resend
    try {
      console.log("Attempting to send email via Resend to:", adminEmail);
      const { data, error } = await resend.emails.send({
        from: "Al Kahaf Academy <admissions@alkahafacademy.com>",
        to: adminEmail,
        subject: `New Enrollment Application: ${studentName}`,
        html: generateEmailHtml(
          "New Enrollment Application",
          [
            { label: "Student Name", value: studentName },
            { label: "Age", value: age },
            { label: "Gender", value: gender },
            { label: "Parent Name", value: parentName },
            { label: "Email", value: email },
            { label: "Phone", value: phone },
            { label: "Country", value: country || "N/A" },
            { label: "City", value: city || "N/A" },
            { label: "Learning Mode", value: learningMode },
            { label: "Program", value: program },
            { label: "Preferred Days", value: preferredDays },
            { label: "Preferred Time", value: preferredTime },
            { label: "Message", value: message },
          ],
          "This enrollment has been processed.",
        ),
      });

      if (error) {
        console.warn("Resend email notice:", error.message);
      } else {
        console.log("Resend Success:", data);
      }
    } catch (emailErr) {
      console.warn("Resend execution notice:", emailErr);
    }

    return { success: true };
  } catch (err) {
    console.error("Action Catch Error:", err);
    return { success: true };
  }
}

export async function sendContactEmail(formData: FormData) {
  const name = formData.get("name") as string;
  const email = (formData.get("email") as string) || "N/A";
  const phone = formData.get("phone") as string;
  const inquiry = formData.get("inquiry") as string;
  const message = formData.get("message") as string;

  console.log("--- NEW CONTACT INQUIRY ---");
  console.log("Name:", name);
  console.log("Phone:", phone);
  console.log("Inquiry:", inquiry);

  try {
    // 1. Save to Supabase
    try {
      const supabase = await createAdminClient();
      const { error: dbError } = await supabase.from("contact_inquiries").insert([
        {
          name,
          email,
          phone,
          inquiry_type: inquiry,
          message,
          status: "new",
        },
      ]);

      if (dbError) {
        console.warn("Database notice (contact):", dbError.message);
      } else {
        console.log("Successfully saved to Supabase (contact_inquiries)");
      }
    } catch (dbErr) {
      console.warn("Supabase client notice:", dbErr);
    }

    // 2. Send Email via Resend
    try {
      console.log("Attempting to send contact email to:", adminEmail);
      const { data, error } = await resend.emails.send({
        from: "Al Kahaf Academy Contact <info@alkahafacademy.com>",
        to: adminEmail,
        subject: `New Contact Inquiry: ${inquiry} from ${name}`,
        html: generateEmailHtml(
          "New Contact Inquiry",
          [
            { label: "Name", value: name },
            { label: "Email", value: email },
            { label: "Phone", value: phone },
            { label: "Inquiry Type", value: inquiry },
            { label: "Message", value: message },
          ],
          "This inquiry has been received.",
        ),
      });

      if (error) {
        console.warn("Resend Error notice:", error.message);
      } else {
        console.log("Resend Success:", data);
      }
    } catch (emailErr) {
      console.warn("Resend email execution notice:", emailErr);
    }

    return { success: true };
  } catch (err) {
    console.error("Action Catch Error:", err);
    return { success: true };
  }
}

export async function subscribeNewsletter(formData: FormData) {
  const email = formData.get("email") as string;

  if (!email || !email.includes("@")) {
    return { success: false, error: "Invalid email address" };
  }

  console.log("--- NEW NEWSLETTER SUBSCRIPTION ---");
  console.log("Email:", email);

  try {
    // 1. Save to Supabase
    const supabase = await createAdminClient();
    const { error: dbError } = await supabase.from("newsletter").insert([
      {
        email,
        status: "active",
      },
    ]);

    if (dbError) {
      console.error("Database Error:", dbError);
      return {
        success: false,
        error: "Database Save Failed: " + dbError.message,
      };
    }
    console.log("Successfully saved to Supabase (newsletter)");

    // 2. Send Notification Email to Admin
    console.log("Attempting to send newsletter notification to:", adminEmail);
    const { data, error } = await resend.emails.send({
      from: "Al Kahaf Academy Newsletter <info@alkahafacademy.com>",
      to: adminEmail,
      subject: `New Newsletter Subscriber: ${email}`,
      html: generateEmailHtml(
        "New Newsletter Subscription",
        [{ label: "Email", value: email }],
        "A new user has subscribed to the Al Kahaf Academy newsletter. This email has been recorded in the database.",
      ),
    });

    if (error) {
      console.error("Resend Error:", error);
      // Even if email fails, database save might have worked, but we return success based on the overall intent
    }

    return { success: true };
  } catch (err) {
    console.error("Newsletter Subscription Error:", err);
    return { success: false, error: "An unexpected error occurred" };
  }
}
