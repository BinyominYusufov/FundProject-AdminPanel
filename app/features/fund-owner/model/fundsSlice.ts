import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface Fund {
  id: string;
  name: string;
  description: string;
  targetAmount: number;
  collectedAmount: number;
  location: string;
  documentName: string;
  createdAt: string;
}

export interface FundDonation {
  id: string;
  transactionId: string;
  donorName: string;
  fundId: string;
  fundName: string;
  amount: number;
  date: string;
  status: "completed" | "pending" | "failed";
  method: "Credit Card" | "PayPal" | "Bank Transfer" | "Apple Pay" | "Google Pay";
}

interface FundsState {
  funds: Fund[];
  donations: FundDonation[];
}

const initialState: FundsState = {
  funds: [],
  donations: [],
};

const fundsSlice = createSlice({
  name: "fundOwnerFunds",
  initialState,
  reducers: {
    addFund(state, action: PayloadAction<Omit<Fund, "id" | "collectedAmount" | "createdAt">>) {
      if (!action.payload.documentName) {
        throw new Error("Supporting document is required");
      }
      const fund: Fund = {
        ...action.payload,
        id: `fund-${Date.now()}`,
        collectedAmount: 0,
        createdAt: new Date().toISOString(),
      };
      state.funds.push(fund);
    },
    resetFunds() {
      return initialState;
    },
  },
});

export const { addFund, resetFunds } = fundsSlice.actions;
export const fundsReducer = fundsSlice.reducer;
