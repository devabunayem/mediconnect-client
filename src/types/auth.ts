export type UserRole = "patient" | "operator" | "admin";

export type OperatorType = "doctor" | "clinic";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  operatorType?: OperatorType;
  isVerified: boolean;
}
