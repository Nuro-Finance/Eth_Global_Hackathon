import { MY_CARD_NOIR_GRADIENT } from "@/lib/cardSkins";
import { DEMO_USER_EMAIL, DEMO_USER_FULL_NAME } from "@/config/demo-user";

export const MOCK_USER = {
    id: "db01a59c-a418-4da0-a4aa-fb032d500b04",
    email: DEMO_USER_EMAIL,
    fullName: DEMO_USER_FULL_NAME,
    kycStatus: "approved"
};

export const MOCK_CARDS = [
    {
        id: "c1",
        // Full PAN needed for on-card reveal; masked UI still shows •••• + last4
        cardNumber: "4532 0198 7741 1234",
        cardHolder: DEMO_USER_FULL_NAME,
        expiryDate: "12/28",
        cardType: "VISA",
        gradient: MY_CARD_NOIR_GRADIENT,
        cardColor: "#151313",
        cardName: "My Card",
        balance: 2800.88,
        isActive: true,
        isLocked: false,
        dailyLimit: 2000,
        cvv: "047",
    },
    {
        id: "c2",
        cardNumber: "5500 0000 0000 5678",
        cardHolder: DEMO_USER_FULL_NAME,
        expiryDate: "06/27",
        cardType: "MASTERCARD",
        gradient: "linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)",
        cardColor: "#1e3a72",
        cardName: "Ad Spending",
        balance: 520.42,
        isActive: true,
        isLocked: true,
        dailyLimit: 500,
        cvv: "218",
    },
    {
        id: "c3",
        cardNumber: "4012 8888 8888 3456",
        cardHolder: DEMO_USER_FULL_NAME,
        expiryDate: "03/29",
        cardType: "VISA",
        gradient: "linear-gradient(135deg, #4c1d95 0%, #8b5cf6 100%)",
        cardColor: "#4c1d95",
        cardName: "Reserve",
        balance: 412.18,
        isActive: true,
        isLocked: false,
        dailyLimit: 1500,
        cvv: "093",
    },
];

export const MOCK_TRANSACTIONS = [
    {
        id: "t1",
        name: "Apple Store",
        type: "cardPayment",
        amount: 1299.00,
        isIncoming: false,
        category: "shopping",
        date: new Date().toISOString(),
        status: "completed",
        cardId: "c1"
    },
    {
        id: "t2",
        name: "USDC Deposit",
        type: "directDeposit",
        amount: 2500.00,
        isIncoming: true,
        category: "income",
        date: new Date(Date.now() - 86400000).toISOString(),
        status: "completed",
        cardId: "c1"
    },
    {
        id: "t3",
        name: "Uber",
        type: "cardPayment",
        amount: 24.5,
        isIncoming: false,
        category: "transport",
        date: new Date(Date.now() - 86400000 * 2).toISOString(),
        status: "completed",
        cardId: "c1",
    },
    {
        id: "t4",
        name: "Netflix",
        type: "subscription",
        amount: 19.99,
        isIncoming: false,
        category: "entertainment",
        date: new Date(Date.now() - 86400000 * 3).toISOString(),
        status: "completed",
        cardId: "c1",
    },
];

/** Upcoming widget — developer subscriptions (debits only). */
export const MOCK_UPCOMING_TRANSACTIONS = [
    {
        id: "up1",
        name: "Claude Max",
        type: "recurringPayment",
        amount: 100.0,
        isIncoming: false,
        category: "entertainment",
        date: new Date(Date.now() + 86400000 * 5).toISOString(),
        status: "pending",
        cardId: "c1",
    },
    {
        id: "up2",
        name: "Supabase",
        type: "recurringPayment",
        amount: 25.0,
        isIncoming: false,
        category: "utilities",
        date: new Date(Date.now() + 86400000 * 12).toISOString(),
        status: "pending",
        cardId: "c1",
    },
    {
        id: "up3",
        name: "Framer",
        type: "recurringPayment",
        amount: 30.0,
        isIncoming: false,
        category: "entertainment",
        date: new Date(Date.now() + 86400000 * 18).toISOString(),
        status: "pending",
        cardId: "c1",
    },
];

export const MOCK_NOTIFICATIONS = [
    {
        id: "n1",
        title: "Transaction Successful",
        message: "Your deposit of 2500 USDC has been credited.",
        type: "transaction",
        is_read: false,
        created_at: new Date().toISOString()
    },
    {
        id: "n2",
        title: "Security Alert",
        message: "New login detected from unusual IP.",
        type: "security",
        is_read: true,
        created_at: new Date(Date.now() - 3600000).toISOString()
    }
];
