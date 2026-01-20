import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { Resend } from "npm:resend@2.0.0";

const supabaseAdmin = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
);

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface PayslipEmailRequest {
  employeeEmail: string;
  employeeName: string;
  employeeId: string;
  payrollRunName: string;
  payPeriod: string;
  payslipPdf: string; // Base64 encoded PDF
  companyName: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body: PayslipEmailRequest = await req.json();
    const {
      employeeEmail,
      employeeName,
      employeeId,
      payrollRunName,
      payPeriod,
      payslipPdf,
      companyName
    } = body;

    if (!employeeEmail || !payslipPdf) {
      return new Response(
        JSON.stringify({ error: "Employee email and PDF are required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // Convert base64 PDF to buffer
    const pdfBuffer = Uint8Array.from(atob(payslipPdf), c => c.charCodeAt(0));

    console.log(`📧 Sending payslip email to ${employeeEmail} for ${employeeName}`);

    // Send email with PDF attachment
    const emailResult = await resend.emails.send({
      from: "HR Portal <payroll@joy-hr.com>",
      to: [employeeEmail],
      subject: `Your Payslip - ${payrollRunName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f8f9fa;">
          <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #2563eb; margin: 0; font-size: 28px;">Your Payslip</h1>
              <p style="color: #6b7280; margin: 10px 0 0 0; font-size: 16px;">${companyName}</p>
            </div>
            
            <div style="background-color: #eff6ff; padding: 20px; border-radius: 8px; border-left: 4px solid #2563eb; margin-bottom: 25px;">
              <h2 style="color: #1e40af; margin: 0 0 15px 0; font-size: 20px;">📄 Payslip Details</h2>
              <p style="color: #374151; margin: 5px 0;"><strong>Employee:</strong> ${employeeName}</p>
              <p style="color: #374151; margin: 5px 0;"><strong>Employee ID:</strong> ${employeeId}</p>
              <p style="color: #374151; margin: 5px 0;"><strong>Pay Period:</strong> ${payPeriod}</p>
              <p style="color: #374151; margin: 5px 0;"><strong>Payroll Run:</strong> ${payrollRunName}</p>
            </div>
            
            <p style="color: #374151; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
              Hello <strong>${employeeName}</strong>,<br><br>
              Please find attached your payslip for the period ${payPeriod}. This is a confidential document.
            </p>
            
            <div style="background-color: #f3f4f6; padding: 15px; border-radius: 6px; margin: 25px 0;">
              <p style="color: #6b7280; font-size: 14px; margin: 0; text-align: center;">
              <strong>Note:</strong> This is an automated email. If you have any questions about your payslip, please contact your HR department.
              </p>
            </div>

            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
              <p style="color: #9ca3af; font-size: 12px; margin: 0;">
                This email was sent automatically by ${companyName}'s HR System
              </p>
            </div>
          </div>
        </div>
      `,
      attachments: [
        {
          filename: `Payslip_${employeeId}_${payrollRunName.replace(/\s+/g, '_')}.pdf`,
          content: pdfBuffer,
        },
      ],
    });

    if (emailResult.error) {
      console.error("❌ Error sending payslip email:", emailResult.error);
      return new Response(
        JSON.stringify({ error: emailResult.error.message }),
        {
          status: 500,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    console.log("✅ Payslip email sent successfully:", emailResult.data);

    return new Response(
      JSON.stringify({
        success: true,
        messageId: emailResult.data?.id,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error("💥 Error in send-payslip-email function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);



