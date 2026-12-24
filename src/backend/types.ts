export type Sex = "male" | "female";
export type ActivityLevel =
  | "sedentary"
  | "light"
  | "moderate"
  | "heavy"
  | "extreme";
export type Goal = "bulking" | "cutting" | "maintenance";
export type StageId = "lean" | "athletic" | "muscular" | "bodybuilder";

/** Data diri dan kebutuhan tubuh, disimpan di Firestore: users/{uid} */
export type Profile = {
  uid: string;
  email: string;
  fullName: string;
  birthPlace: string;
  birthDate: string; // YYYY-MM-DD
  address: string;
  phone: string;
  sex: Sex;
  heightCm: number;
  weightKg: number;
  activity: ActivityLevel;
  goal: Goal;
  stage: StageId;
  profileComplete: boolean; // true setelah formulir pertama disimpan
};
