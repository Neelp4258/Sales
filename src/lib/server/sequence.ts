// ═══════════════════════════════════════════════════════════════════
// SEQUENCE GENERATOR
// Auto-numbering for invoices, orders, and other documents
// ═══════════════════════════════════════════════════════════════════

import { adminDb, FieldValue } from '$lib/firebase/admin';
import { COLLECTIONS } from '$lib/firebase/collections';

interface SequenceConfig {
	prefix: string;
	suffix?: string;
	padLength: number;
	separator?: string;
	includeYear?: boolean;
	includeMonth?: boolean;
}

const DEFAULT_SEQUENCES: Record<string, SequenceConfig> = {
	sales_invoice: { prefix: 'INV', padLength: 5, separator: '-', includeYear: true },
	sales_order: { prefix: 'SO', padLength: 5, separator: '-', includeYear: true },
	purchase_order: { prefix: 'PO', padLength: 5, separator: '-', includeYear: true },
	purchase_invoice: { prefix: 'PI', padLength: 5, separator: '-', includeYear: true },
	payment_receipt: { prefix: 'REC', padLength: 5, separator: '-', includeYear: true },
	payment_made: { prefix: 'PAY', padLength: 5, separator: '-', includeYear: true },
	credit_note: { prefix: 'CN', padLength: 5, separator: '-', includeYear: true },
	debit_note: { prefix: 'DN', padLength: 5, separator: '-', includeYear: true },
	vendor: { prefix: 'VND', padLength: 4, separator: '' },
	client: { prefix: 'CLT', padLength: 4, separator: '' },
	product: { prefix: 'PRD', padLength: 5, separator: '' },
	lead: { prefix: 'LD', padLength: 5, separator: '' },
	adjustment: { prefix: 'ADJ', padLength: 5, separator: '-', includeYear: true }
};

/**
 * Get the current financial year string (e.g., "2425" for 2024-25)
 */
function getFinancialYear(): string {
	const now = new Date();
	const year = now.getFullYear();
	const month = now.getMonth() + 1; // 0-indexed

	// Financial year starts in April (month 4)
	const fyStart = month >= 4 ? year : year - 1;
	const fyEnd = fyStart + 1;

	return `${fyStart.toString().slice(-2)}${fyEnd.toString().slice(-2)}`;
}

/**
 * Generate the next number in a sequence (with transaction)
 */
export async function generateSequenceNumber(
	sequenceType: string,
	transaction?: FirebaseFirestore.Transaction
): Promise<string> {
	const config = DEFAULT_SEQUENCES[sequenceType];
	if (!config) {
		throw new Error(`Unknown sequence type: ${sequenceType}`);
	}

	const fy = config.includeYear ? getFinancialYear() : '';
	const sequenceId = config.includeYear ? `${sequenceType}_${fy}` : sequenceType;
	const sequenceRef = adminDb.collection(COLLECTIONS.SEQUENCES).doc(sequenceId);

	let nextNumber: number;

	if (transaction) {
		const sequenceDoc = await transaction.get(sequenceRef);

		if (sequenceDoc.exists) {
			nextNumber = (sequenceDoc.data()?.currentNumber || 0) + 1;
			transaction.update(sequenceRef, {
				currentNumber: nextNumber,
				lastGeneratedAt: FieldValue.serverTimestamp()
			});
		} else {
			nextNumber = 1;
			transaction.set(sequenceRef, {
				id: sequenceId,
				prefix: config.prefix,
				suffix: config.suffix || '',
				currentNumber: nextNumber,
				padLength: config.padLength,
				financialYear: fy || null,
				lastGeneratedAt: FieldValue.serverTimestamp()
			});
		}
	} else {
		// Run without transaction (less safe but simpler)
		const sequenceDoc = await sequenceRef.get();

		if (sequenceDoc.exists) {
			nextNumber = (sequenceDoc.data()?.currentNumber || 0) + 1;
			await sequenceRef.update({
				currentNumber: nextNumber,
				lastGeneratedAt: FieldValue.serverTimestamp()
			});
		} else {
			nextNumber = 1;
			await sequenceRef.set({
				id: sequenceId,
				prefix: config.prefix,
				suffix: config.suffix || '',
				currentNumber: nextNumber,
				padLength: config.padLength,
				financialYear: fy || null,
				lastGeneratedAt: FieldValue.serverTimestamp()
			});
		}
	}

	// Format the number
	const paddedNumber = nextNumber.toString().padStart(config.padLength, '0');
	const separator = config.separator || '';

	let result = config.prefix;
	if (fy) {
		result += separator + fy;
	}
	result += separator + paddedNumber;
	if (config.suffix) {
		result += config.suffix;
	}

	return result;
}

/**
 * Get the current sequence number without incrementing
 */
export async function getCurrentSequenceNumber(sequenceType: string): Promise<number> {
	const config = DEFAULT_SEQUENCES[sequenceType];
	if (!config) {
		throw new Error(`Unknown sequence type: ${sequenceType}`);
	}

	const fy = config.includeYear ? getFinancialYear() : '';
	const sequenceId = config.includeYear ? `${sequenceType}_${fy}` : sequenceType;
	const sequenceRef = adminDb.collection(COLLECTIONS.SEQUENCES).doc(sequenceId);

	const sequenceDoc = await sequenceRef.get();
	return sequenceDoc.exists ? sequenceDoc.data()?.currentNumber || 0 : 0;
}
