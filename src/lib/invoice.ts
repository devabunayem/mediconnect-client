import { jsPDF } from "jspdf";
import type { Appointment } from "@/types/auth";

export function downloadConsultationInvoice(
  apt: Appointment,
  patientFallbackName = "Patient",
  patientFallbackEmail = ""
): void {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const doctor =
    apt.doctorId && typeof apt.doctorId === "object"
      ? apt.doctorId
      : {
          name: "Verified Specialist",
          department: "General Medicine",
          clinicAffiliation: "MediConnect Clinic",
          licenseNumber: "",
        };

  const patientName =
    apt.patientName ||
    (apt.patientId && typeof apt.patientId === "object" ? apt.patientId.name : "") ||
    patientFallbackName;
  const patientEmail =
    (apt.patientId && typeof apt.patientId === "object" ? apt.patientId.email : "") ||
    patientFallbackEmail;

  const isPaid = apt.paymentStatus === "Paid";
  const invoiceNo = `MC-${apt._id.slice(-8).toUpperCase()}`;

  // Top Cobalt Brand Band
  doc.setFillColor(18, 86, 216);
  doc.rect(0, 0, 210, 42, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("MediConnect", 18, 21);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text("Next-Gen Telehealth & Specialist Care", 18, 28);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("CONSULTATION INVOICE", 192, 19, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text(`Ref: ${invoiceNo}`, 192, 26, { align: "right" });

  // Status Pill
  doc.setFillColor(isPaid ? 220 : 254, isPaid ? 252 : 243, isPaid ? 231 : 199);
  doc.roundedRect(156, 30, 36, 7, 3.5, 3.5, "F");
  doc.setTextColor(isPaid ? 21 : 146, isPaid ? 128 : 64, isPaid ? 61 : 14);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text(isPaid ? "PAID" : "UNPAID", 174, 34.7, { align: "center" });

  // Two-column metadata cards
  doc.setFillColor(250, 249, 247);
  doc.setDrawColor(230, 230, 227);
  doc.roundedRect(18, 52, 83, 38, 4, 4, "FD");
  doc.roundedRect(109, 52, 83, 38, 4, 4, "FD");

  doc.setTextColor(147, 147, 144);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.text("BILLED TO (PATIENT)", 24, 60);
  doc.text("CONSULTING SPECIALIST", 115, 60);

  doc.setTextColor(13, 13, 13);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(patientName, 24, 68);
  doc.text(doctor.name || "Verified Specialist", 115, 68);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.8);
  doc.setTextColor(97, 98, 94);
  if (patientEmail) doc.text(patientEmail, 24, 74);
  if (apt.patientPhone) doc.text(apt.patientPhone, 24, 80);

  doc.text(doctor.department || "Specialist Care", 115, 74);
  if (doctor.clinicAffiliation) doc.text(doctor.clinicAffiliation, 115, 80);
  if (doctor.licenseNumber) {
    doc.setFontSize(8);
    doc.setTextColor(18, 86, 216);
    doc.text(`Reg. / License: ${doctor.licenseNumber}`, 115, 86);
  }

  // Schedule Strip
  doc.setFillColor(243, 246, 253);
  doc.setDrawColor(220, 229, 249);
  doc.roundedRect(18, 99, 174, 22, 4, 4, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(18, 86, 216);
  doc.text("DATE", 25, 107);
  doc.text("TIME WINDOW", 72, 107);
  doc.text("FORMAT", 124, 107);
  doc.text("STATUS", 160, 107);

  doc.setFontSize(10);
  doc.setTextColor(13, 13, 13);
  doc.text(apt.date, 25, 115);
  doc.text(`${apt.startTime} - ${apt.endTime}`, 72, 115);
  doc.text(apt.mode, 124, 115);
  doc.text(apt.status, 160, 115);

  // Fee Breakdown Table
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(147, 147, 144);
  doc.text("DESCRIPTION", 20, 136);
  doc.text("AMOUNT (USD)", 190, 136, { align: "right" });

  doc.setDrawColor(230, 230, 227);
  doc.line(18, 139, 192, 139);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(13, 13, 13);
  doc.text(`Specialist Consultation (${apt.visitType || "Clinical Visit"})`, 20, 148);
  doc.text(`$${apt.consultationFee.toFixed(2)}`, 190, 148, { align: "right" });

  doc.text("Platform Reservation & Collision Protection", 20, 158);
  doc.text("$0.00", 190, 158, { align: "right" });

  doc.line(18, 166, 192, 166);

  doc.setFillColor(13, 13, 13);
  doc.roundedRect(18, 172, 174, 16, 4, 4, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("TOTAL", 26, 182);
  doc.text(`$${apt.consultationFee.toFixed(2)} USD`, 184, 182, { align: "right" });

  // Clinical notes / Prescription if available
  const nextY = 204;
  if (apt.prescription) {
    doc.setFillColor(250, 249, 247);
    doc.setDrawColor(230, 230, 227);
    doc.roundedRect(18, nextY, 174, 24, 4, 4, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(18, 86, 216);
    doc.text("PRESCRIPTION & CLINICAL NOTES", 24, nextY + 8);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(13, 13, 13);
    const wrapped = doc.splitTextToSize(apt.prescription, 162);
    doc.text(wrapped.slice(0, 2), 24, nextY + 15);
  }

  // Footer
  doc.setDrawColor(239, 239, 235);
  doc.line(18, 272, 192, 272);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.2);
  doc.setTextColor(122, 123, 118);
  doc.text(
    "MediConnect Healthcare Platform · House 42, Road 11, Banani, Dhaka 1213",
    105,
    279,
    { align: "center" }
  );
  doc.text("Support: care@mediconnect.com.bd · 24/7 Helpline: +880 9612-345678", 105, 285, {
    align: "center",
  });

  doc.save(`MediConnect-Invoice-${invoiceNo}.pdf`);
}
