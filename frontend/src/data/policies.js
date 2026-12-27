export const POLICY_VERSION = "2026-12-25";
export const POLICY_EFFECTIVE = "25 December 2026";
export const SUPPORT_EMAIL = "support@yukticart.com";

export const LINKS = {
  terms: "/policies/terms",
  privacy: "/policies/privacy",
  guide: "/gift-card-guide",
  giftTerms: "/policies/gift-card-terms",
  cashback: "/policies/cashback-terms",
  refund: "/policies/refund-cancellation",
};

const TBC = "To be confirmed by YuktiCart before launch.";

export const POLICIES = {
  "gift-card-terms": {
    title: "Gift Card Terms & Conditions",
    intro: "These terms apply to every gift card you choose through YuktiCart, in addition to the issuing brand's own terms.",
    sections: [
      { h: "A. Validity", items: [
        "Every gift card has a specific validity period.",
        "The validity date will be displayed wherever applicable before purchase or in the gift card details.",
        "Customers are responsible for checking the expiry date.",
        "Expired gift cards cannot be reactivated or redeemed unless the issuing brand's policy or applicable law permits it.",
      ] },
      { h: "B. Non-Refundable and Non-Reversible Transactions", items: [
        "Once a gift card has been successfully purchased and issued, the transaction cannot ordinarily be cancelled, reversed or refunded.",
        "Gift cards cannot be exchanged for cash.",
        "Gift card balances cannot ordinarily be transferred or converted into cash.",
        "Exceptions apply where required by applicable law or where the issuer's policy provides otherwise.",
      ] },
      { h: "C. Responsibility for Redemption", items: [
        "YuktiCart facilitates access to gift card offers and purchases.",
        "Gift card redemption is governed by the respective issuing brand.",
        "YuktiCart is not responsible for the brand's website/app downtime, rejected transactions, technical errors, changes in redemption procedures or restrictions imposed by the issuing brand, except where responsibility cannot legally be excluded.",
        "Customers must verify that the selected gift card is suitable for their intended purchase before completing payment.",
      ] },
      { h: "D. Incorrect Details", items: [
        "Customers are responsible for entering the correct gift card code, PIN and other required details.",
        "YuktiCart cannot guarantee recovery of balances lost through incorrect redemption details or unauthorized sharing, subject to applicable law.",
      ] },
      { h: "E. Regional and Usage Restrictions", items: [
        "Gift cards may be restricted to specific countries, regions, stores, websites, products or services.",
        "Some gift cards may not be applicable to discounted products, subscriptions or certain categories.",
        "Customers must review the individual brand's restrictions before purchasing.",
      ] },
      { h: "F. Partial Redemption", items: [
        "Whether unused balances can be retained for future purchases depends on the issuing brand's policy.",
        "Minimum transaction amounts and other redemption restrictions may apply.",
      ] },
      { h: "G. Lost, Stolen, or Shared Gift Cards", items: [
        "Customers should keep their gift card codes and PINs confidential.",
        "YuktiCart is not responsible for unauthorized usage following disclosure or sharing of gift card credentials, except where applicable law provides otherwise.",
      ] },
    ],
  },
  "cashback-terms": {
    title: "Cashback Terms & Conditions",
    intro: "How cashback works on YuktiCart today, based on how the platform currently tracks and confirms cashback.",
    sections: [
      { h: "Earning cashback", items: [
        "Cashback is earned when you visit a store through YuktiCart and complete an eligible order.",
        "Cashback is paid on the final amount after discounts, excluding taxes, shipping and wallet top-ups.",
        "Use the same device and browser after leaving YuktiCart. Orders placed in the app after opening the website may not track.",
        "Some stores pay cashback by product category, so rates are shown as \"up to\".",
      ] },
      { h: "Gift cards and stacking", items: [
        "Each brand page shows whether stacking is allowed: using that brand's gift card and still earning cashback on the same order.",
        "Where stacking is not allowed, the store does not pay cashback on gift-card-paid orders, so choose either the gift card or the cashback.",
        "Combined savings shown on YuktiCart are estimates calculated from the listed gift card discount and cashback rate.",
      ] },
      { h: "Tracking and confirmation", items: [
        "Tracked cashback first appears as Pending in your Wallet.",
        "It becomes Confirmed after the store's return window closes; YuktiCart currently shows 45 days for confirmation.",
        "Cancelled, returned or exchanged orders are not eligible.",
        "Actual cashback approval and amount depend on the retailer's reports.",
        "Cashback not tracked? Submit your Order ID from your Wallet and we will match it.",
      ] },
      { h: "Rates and withdrawals", items: [
        "Stores may change rates without notice; the rate at the time of purchase applies.",
        "Confirmed cashback can be withdrawn to the UPI ID in your profile once withdrawals open at launch.",
        `Minimum withdrawal amount and payout timelines: ${TBC}`,
      ] },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    draft: true,
    intro: "This page lists what YuktiCart currently collects and why. Sections marked \"to be confirmed\" still need YuktiCart's final legal wording.",
    sections: [
      { h: "Information we collect", items: [
        "Mobile number, used to sign you in with a one-time code.",
        "Name, email, age, gender, city and optional referral code you enter at sign-up or in your profile.",
        "UPI ID, if you add one for cashback withdrawals.",
        "Gift card picks you save, Order ID claims and reviews you submit.",
        "A record of the policies you accepted, with the date, time and policy version.",
      ] },
      { h: "How we use it", items: [
        "To run your account and Wallet, match cashback to your orders and show your saved gift card picks.",
        "To review and publish reviews you submit.",
        "To keep a record of your policy acceptances.",
      ] },
      { h: "Sharing with third parties", items: [TBC] },
      { h: "Data retention and deletion", items: [TBC] },
      { h: "Cookies and tracking", items: [TBC] },
      { h: "Grievance officer and contact", items: [`Questions about your data: ${SUPPORT_EMAIL}.`, `Grievance officer details: ${TBC}`] },
    ],
  },
  "refund-cancellation": {
    title: "Refund & Cancellation Policy",
    intro: "How cancellations and refunds work for gift cards and cashback on YuktiCart.",
    sections: [
      { h: "Gift cards", items: [
        "Once a gift card has been successfully purchased and issued, the transaction cannot ordinarily be cancelled, reversed or refunded.",
        "Gift cards cannot be exchanged for cash, and balances cannot ordinarily be transferred or converted into cash.",
        "Exceptions apply where required by applicable law or where the issuer's policy provides otherwise.",
        "Live gift card issuance has not started yet, so YuktiCart does not currently charge any payment. Saved picks in your Wallet can be removed at any time.",
      ] },
      { h: "Cashback", items: [
        "Cashback on cancelled, returned or exchanged orders is not eligible and may be reversed.",
      ] },
      { h: "Failed or duplicate payments", items: [`Refund timelines and process for failed or duplicate payments: ${TBC}`] },
      { h: "Contact", items: [`Write to ${SUPPORT_EMAIL} with your order reference.`] },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    draft: true,
    intro: "The general terms for using YuktiCart. The gift card, cashback, privacy and refund policies linked below form part of these terms.",
    sections: [
      { h: "Using YuktiCart", items: [
        "YuktiCart helps you compare gift card discounts and cashback, and shows an estimated combined saving before you shop.",
        "Savings shown are estimates based on listed rates. Final amounts depend on the brand and the retailer's reports.",
        "Gift card redemption takes place on the respective brand's platform, not directly on YuktiCart.",
      ] },
      { h: "Your account", items: [
        "You sign in with your mobile number and a one-time code. Keep your account and gift card details confidential.",
        "Information you provide must be accurate.",
      ] },
      { h: "Eligibility, liability and governing law", items: [TBC] },
    ],
  },
};
