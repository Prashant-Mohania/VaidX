
import { z } from "zod";

export const FACILITY_DETAILS_STORAGE_KEY = "vaidx-facility-details";
export const ADMIN_PASSCODE_SESSION_KEY = "vaidx-admin-auth";
export const ADMIN_CREATED_USERS_KEY = "vaidx-admin-created-users";
export const ADMIN_PASSCODE = "8699";
export const LOCAL_STORAGE_KEY_INVOICES = "vaidx-invoices";
export const LOCAL_STORAGE_KEY_PATIENTS = "vaidx-patients";
export const LOCAL_STORAGE_KEY_EXPENSES = "vaidx-expenses";
export const LOCAL_STORAGE_KEY_PRESCRIPTIONS = "vaidx-prescriptions";
export const LOCAL_STORAGE_KEY_FOLLOWUPS = "vaidx-follow-ups";
export const LOCAL_STORAGE_KEY_SERVICES = "vaidx-services";


export const VitalsSchema = z.object({
  bloodPressure: z.string().optional(), // e.g., "120/80"
  heartRate: z.string().optional(), // e.g., "72 bpm"
  temperature: z.string().optional(), // e.g., "98.6°F"
  respiratoryRate: z.string().optional(), // e.g., "16 bpm"
  oxygenSaturation: z.string().optional(), // e.g., "98%"
});
export type Vitals = z.infer<typeof VitalsSchema>;

export const PatientSchema = z.object({
  id: z.string().optional(),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  dateOfBirth: z.date({ required_error: "Date of birth is required" }),
  gender: z.enum(["Male", "Female", "Other"]),
  contactNumber: z.string().min(10, "Contact number must be at least 10 digits"),
  email: z.string().email("Invalid email address").optional().or(z.literal('')),
  address: z.string().min(1, "Address is required"),
  insuranceProvider: z.string().optional().default(''),
  insurancePolicyNumber: z.string().optional().default(''),
  medicalHistorySummary: z.string().optional().default(''),
  appointmentDateTime: z.date({ required_error: "Appointment date and time are required" }).optional(),
  preExistingConditions: z.array(z.string()).optional(),
  attachmentName: z.string().optional(),
  attachmentType: z.string().optional(),
  vitals: VitalsSchema.optional(),
});
export type Patient = z.infer<typeof PatientSchema>;

export const InvoiceItemSchema = z.object({
  id: z.string().optional(),
  category: z.enum(["Consultation", "Medicines", "Regular Check-up", "Procedure", "Other"], {
    required_error: "Item category is required",
  }),
  description: z.string().min(1, "Item description or name is required"),
  quantity: z.number().min(1, "Quantity must be at least 1"),
  unitPrice: z.number().min(0, "Unit price cannot be negative"),
});
export type InvoiceItem = z.infer<typeof InvoiceItemSchema>;

export const InvoiceSchema = z.object({
  id: z.string().optional(),
  patientId: z.string().min(1, "Patient selection is required"),
  invoiceDate: z.date({ required_error: "Invoice date is required" }),
  dueDate: z.date({ required_error: "Due date is required" }),
  items: z.array(InvoiceItemSchema).min(1, "Invoice must have at least one item"),
  paymentMethod: z.enum(["Cash", "UPI", "Credit Card", "Not Specified"]),
  status: z.enum(["Draft", "Sent", "Paid", "Overdue"]),
  notes: z.string().optional(),
});
export type Invoice = z.infer<typeof InvoiceSchema>;

export const PrescriptionItemSchema = z.object({
  drugName: z.string().min(1, "Drug name is required"),
  dosage: z.string().min(1, "Dosage is required"),
  frequency: z.string().min(1, "Frequency is required"),
  notes: z.string().optional(),
});
export type PrescriptionItem = z.infer<typeof PrescriptionItemSchema>;

export const PrescriptionSchema = z.object({
  id: z.string().optional(),
  patientId: z.string().min(1, "Patient selection is required"),
  items: z.array(PrescriptionItemSchema).min(1, "Prescription must have at least one drug item."),
  labTests: z.array(z.string()).optional(),
  prescriptionDate: z.date({ required_error: "Prescription date is required" }),
  prescribingDoctor: z.string().min(1, "Prescribing doctor is required"),
  notes: z.string().optional(),
});
export type Prescription = z.infer<typeof PrescriptionSchema>;


export const FollowUpSchema = z.object({
  id: z.string().optional(),
  patientId: z.string().min(1, "Patient selection is required"),
  appointmentDate: z.date({ required_error: "Appointment date is required" }),
  reason: z.string().min(1, "Reason for follow-up is required"),
  notes: z.string().optional(),
  status: z.enum(["Scheduled", "Completed", "Cancelled"]),
  createdAt: z.date().optional(), // To track when it was scheduled
});
export type FollowUp = z.infer<typeof FollowUpSchema>;

export const ExpenseSchema = z.object({
  id: z.string().optional(),
  expenseType: z.enum([
    "Medicines",
    "Salary",
    "Rent",
    "Electricity Bill",
    "Miscellaneous",
  ], { required_error: "Expense type is required" }),
  expenseDetails: z.string().optional(), // For medicine name, employee name, etc.
  medicineQuantity: z.number().optional(),
  medicineCategory: z.string().optional(),
  expenseDate: z.date({ required_error: "Expense date is required" }),
  dueDate: z.date({ required_error: "Due date is required" }),
  amount: z.number().positive("Amount must be a positive number"),
  status: z.enum(["Paid", "Due", "Discarded"], { required_error: "Status is required" }),
  notes: z.string().optional(),
});
export type Expense = z.infer<typeof ExpenseSchema>;

export const ServiceSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Service name is required."),
  price: z.number().min(0, "Price must be a non-negative number."),
});
export type Service = z.infer<typeof ServiceSchema>;

export const LoginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});
export type LoginInput = z.infer<typeof LoginSchema>;

export const FacilityDetailsSchema = z.object({
  facilityName: z.string().min(1, "Facility name is required"),
  address: z.string().min(1, "Address is required"),
  phoneNumber: z.string().min(10, "Phone number must be at least 10 digits"),
  leadDoctorName: z.string().min(1, "Lead doctor's name is required"),
  logoDataUrl: z.string().optional(),
  signatureDataUrl: z.string().optional(),
});
export type FacilityDetails = z.infer<typeof FacilityDetailsSchema>;

export const AdminCreatedUserSchema = z.object({
  id: z.string(),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"), // In a real app, this would be hashed
  createdAt: z.date(),
});
export type AdminCreatedUser = z.infer<typeof AdminCreatedUserSchema>;

export const AdminPasscodeSchema = z.object({
  passcode: z.string().length(4, "Passcode must be 4 digits"),
});

export const NewUserFormSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters long"),
  confirmPassword: z.string().min(6, "Password must be at least 6 characters long"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"], 
});
export type NewUserFormData = z.infer<typeof NewUserFormSchema>;
