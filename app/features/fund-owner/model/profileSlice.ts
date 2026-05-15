import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface FundOwnerProfile {
  logoUrl: string;
  organizationName: string;
  phoneNumber: string;
  about: string;
  city: string;
  country: string;
  street: string;
  building: string;
  isProfileComplete: boolean;
  isVerified: boolean;
}

export type VerificationStatus = "NONE" | "PENDING" | "APPROVED";

export interface FundOwnerVerification {
  fileUrl: string;
  fileName: string;
  status: VerificationStatus;
}

interface ProfileState {
  profile: FundOwnerProfile;
  verification: FundOwnerVerification;
}

function checkProfileComplete(p: Omit<FundOwnerProfile, "isProfileComplete" | "isVerified">): boolean {
  return !!(
    p.logoUrl &&
    p.organizationName &&
    p.phoneNumber &&
    p.about &&
    p.city &&
    p.country &&
    p.street &&
    p.building
  );
}

const initialState: ProfileState = {
  profile: {
    logoUrl: "",
    organizationName: "",
    phoneNumber: "",
    about: "",
    city: "",
    country: "",
    street: "",
    building: "",
    isProfileComplete: false,
    isVerified: false,
  },
  verification: {
    fileUrl: "",
    fileName: "",
    status: "NONE",
  },
};

const profileSlice = createSlice({
  name: "fundOwnerProfile",
  initialState,
  reducers: {
    updateProfile(state, action: PayloadAction<Partial<Omit<FundOwnerProfile, "isProfileComplete" | "isVerified">>>) {
      Object.assign(state.profile, action.payload);
      state.profile.isProfileComplete = checkProfileComplete(state.profile);
    },
    uploadVerificationDocument(state, action: PayloadAction<{ fileUrl: string; fileName: string }>) {
      state.verification.fileUrl = action.payload.fileUrl;
      state.verification.fileName = action.payload.fileName;
      state.verification.status = "PENDING";
    },
    approveVerification(state) {
      state.verification.status = "APPROVED";
      state.profile.isVerified = true;
    },
    resetProfile() {
      return initialState;
    },
  },
});

export const { updateProfile, uploadVerificationDocument, approveVerification, resetProfile } = profileSlice.actions;
export const profileReducer = profileSlice.reducer;
