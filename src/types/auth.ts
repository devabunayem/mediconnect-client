export type UserRole = "patient" | "operator" | "admin";

export type OperatorType = "doctor" | "clinic";

export type VerificationStatus = "pending" | "approved" | "rejected" | "suspended";

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  operatorType?: OperatorType;
  profileImage?: string;
  phone?: string;
  bio?: string;
  department?: string;
  clinicAffiliation?: string;
  location?: string;
  consultationFee?: number;
  experienceYears?: number;
  qualifications?: string;
  conditions?: string[];
  licenseNumber?: string;
  licenseDocumentUrl?: string;
  verificationStatus: VerificationStatus;
  isVerified: boolean;
  averageRating: number;
  totalReviews: number;
  savedSpecialists?: string[];
  openSlotsCount?: number;
  availableModes?: ("Online" | "In-Person")[];
  nextSlotDate?: string | null;
}

export interface Department {
  _id: string;
  name: string;
  slug: string;
  description: string;
  icon?: string;
  isActive?: boolean;
}

export interface Slot {
  _id: string;
  doctorId: string;
  doctorName: string;
  clinicAffiliation?: string;
  date: string;
  startTime: string;
  endTime: string;
  consultationFee: number;
  mode: "In-Person" | "Online";
  isBooked: boolean;
}

export interface Appointment {
  _id: string;
  patientId: string | { _id: string; name: string; email: string; phone?: string; profileImage?: string };
  doctorId: string | { _id: string; name: string; email: string; department?: string; clinicAffiliation?: string; profileImage?: string; licenseNumber?: string };
  slotId: string;
  date: string;
  startTime: string;
  endTime: string;
  mode: "In-Person" | "Online";
  consultationFee: number;
  status: "Pending" | "Confirmed" | "In-Progress" | "Completed" | "Cancelled";
  paymentStatus: "Paid" | "Unpaid";
  patientName?: string;
  patientPhone?: string;
  visitType?: "First Consultation" | "Regular Follow-up" | "Urgent Assessment";
  symptoms?: string;
  attendanceMarked: boolean;
  prescription?: string;
  consultationNotesUrl?: string;
  patientFeedback?: {
    rating: number;
    comment?: string;
    submittedAt?: string;
  };
}
