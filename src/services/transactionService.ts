
import { Transaction, TransactionType, FeeSettings, FeeBasis } from '../types';

const TRANSACTION_LOG_KEY = 'heosTransactionLog';

/**
 * Loads the transaction log from local storage.
 * @returns An array of Transaction objects.
 */
export const loadTransactions = (): Transaction[] => {
  try {
    const logJson = localStorage.getItem(TRANSACTION_LOG_KEY);
    return logJson ? JSON.parse(logJson) : [];
  } catch (error) {
    console.error("Error loading transaction log from local storage:", error);
    return [];
  }
};

/**
 * Saves the entire transaction log to local storage.
 * @param transactions The array of Transaction objects to save.
 */
const saveTransactions = (transactions: Transaction[]): void => {
  try {
    localStorage.setItem(TRANSACTION_LOG_KEY, JSON.stringify(transactions));
  } catch (error) {
    console.error("Error saving transaction log to local storage:", error);
  }
};

/**
 * Calculates a fee and logs a new B2B transaction.
 * @param type The type of transaction.
 * @param chargedProviderName The name of the provider being charged.
 * @param feeSettings The current fee settings from the admin panel.
 * @param baseAmount The base amount for percentage calculations (e.g., cost of a lab test).
 * @returns The updated list of all transactions.
 */
export const logTransaction = (
  type: TransactionType,
  chargedProviderName: string,
  feeSettings: FeeSettings,
  baseAmount?: number
): Transaction[] => {
  let feeCalculated = 0;
  let details = '';

  switch (type) {
    case TransactionType.CONSULTATION:
      const consultFee = feeSettings.consultation;
      feeCalculated = consultFee.value;
      details = `Fixed fee of ₹${consultFee.value}`;
      break;

    case TransactionType.LAB_REFERRAL:
      const labFee = feeSettings.lab;
      if (labFee.basis === FeeBasis.FIXED) {
        feeCalculated = labFee.value;
        details = `Fixed fee of ₹${labFee.value}`;
      } else if (labFee.basis === FeeBasis.PERCENTAGE && baseAmount) {
        let calculated = (baseAmount * labFee.value) / 100;
        if (labFee.maxCap && calculated > labFee.maxCap) {
          calculated = labFee.maxCap;
        }
        feeCalculated = parseFloat(calculated.toFixed(2));
        details = `${labFee.value}% of ₹${baseAmount}, capped at ₹${labFee.maxCap || 'N/A'}`;
      }
      break;

    case TransactionType.PHARMACY_NEW:
      const newRxFee = feeSettings.pharmacyNew;
      feeCalculated = newRxFee.value;
      details = `Fixed fee of ₹${newRxFee.value}`;
      break;

    case TransactionType.PHARMACY_REFILL:
      const refillFee = feeSettings.pharmacyRefill;
      feeCalculated = refillFee.value;
      details = `Fixed fee of ₹${refillFee.value}`;
      break;
  }

  const newTransaction: Transaction = {
    id: new Date().toISOString() + Math.random().toString(36).substr(2, 9),
    timestamp: new Date().toISOString(),
    type,
    chargedProviderName,
    baseAmount,
    feeCalculated,
    details,
  };

  const allTransactions = loadTransactions();
  const updatedTransactions = [newTransaction, ...allTransactions];
  saveTransactions(updatedTransactions);

  console.log("Logged new transaction:", newTransaction);

  return updatedTransactions;
};
