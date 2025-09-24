export enum View {
  Dashboard = 'DASHBOARD',
  CreateRequisition = 'CREATE_REQUISITION',
  Profile = 'PROFILE',
}

export enum JobType {
  Permanent = 'Permanent',
  Contract = 'Contract',
  Consultant = 'Consultant',
}

export enum WorkArrangement {
  Offshore = 'Offshore',
  Onsite = 'Onsite',
}

export enum OnsiteWorkMode {
  Remote = 'Remote',
  Hybrid = 'Hybrid',
  WFO = 'Work from Office',
}

export enum RequisitionStatus {
  Draft = 'Draft',
  Submitted = 'Submitted',
  Approved = 'Approved',
  Rejected = 'Rejected',
  OnHold = 'On Hold',
}

export interface Requisition {
  id: string;
  requisitionNumber: string;
  status: RequisitionStatus;

  // Step 1
  workArrangement: WorkArrangement;
  jobType: JobType;
  jobTitle: string;
  requestedDate: string;
  department: string;
  requestedBy: string;
  hiringManager: string;
  numberOfPositions: number;
  expectedDateOfOnboarding?: { start: string; end: string }; // Offshore only
  idealStartDate?: { start: string; end: string }; // Onsite only
  isBillable: boolean;
  clientBillingRate?: number;
  totalBudget: { min: number; max: number };
  expectedSalaryRange?: { min: number; max: number }; // Offshore only

  // Step 2
  primarySkills: string[];
  secondarySkills: string[];
  certifications: string[];
  experience: number;
  education?: string;

  // Step 3
  projectName: string;
  clientName: string;
  businessUnit: string;
  projectLocation?: string;
  
  // Step 4 is split for conditional logic

  // Step 5
  jobPurpose: string;
  primaryDuties: string;
  goodToHave?: string;
  jobSpecifications: string;
  additionalNotes?: string;

  // Onsite specific fields (can be in Step 4 or 6)
  onsiteWorkMode?: OnsiteWorkMode;
  onsiteLocation?: string;
  onsiteDaysInOffice?: number;
  workShift?: string;
  preferredTimezone?: string;

  // Step 6 (Onsite only)
  additionalInstructions?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  department: string;
  avatarUrl: string;
}
