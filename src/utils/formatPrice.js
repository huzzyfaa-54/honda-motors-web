// src/utils/formatPrice.js
// 9000000  ->  "PKR 9,000,000"
export const formatPrice = (amount) => `PKR ${Number(amount).toLocaleString('en-PK')}`;
