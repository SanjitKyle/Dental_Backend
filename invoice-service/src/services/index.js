import * as repository from '../repository/index.js';
import AppError from '../utils/AppError.js';

export const calculateFinancials = (items = [], taxPercent = 0) => {
    let subtotal = 0;

    const computedItems = items.map((item) => {
        const qty = Math.max(1, Number(item.qty) || 1);
        const rate = Math.max(0, Number(item.rate) || 0);
        let discount = Number(item.discount) || 0;
        
        // ItemTotal = (item.rate * item.qty) - item.discount
        let itemTotal = (rate * qty) - discount;
        if (itemTotal < 0) itemTotal = 0;

        subtotal += itemTotal;

        return {
            description: item.description,
            qty,
            rate,
            discount,
            amount: Math.round(itemTotal * 100) / 100
        };
    });

    subtotal = Math.round(subtotal * 100) / 100;
    const taxRate = Math.max(0, Number(taxPercent) || 0);
    const taxAmount = Math.round((subtotal * (taxRate / 100)) * 100) / 100;
    const totalAmount = Math.round((subtotal + taxAmount) * 100) / 100;

    return {
        items: computedItems,
        subtotal,
        taxPercent: taxRate,
        taxAmount,
        totalAmount
    };
};

export const createInvoice = async (data) => {
    if (!data.items || !Array.isArray(data.items) || data.items.length === 0) {
        throw new AppError('Invoice must contain at least one line item', 400);
    }

    const financials = calculateFinancials(data.items, data.taxPercent);

    const invoicePayload = {
        ...data,
        ...financials,
        status: data.status || 'Pending',
        paymentDate: data.status === 'Paid' ? (data.paymentDate || new Date()) : (data.paymentDate || null)
    };

    return await repository.createInvoice(invoicePayload);
};

export const getInvoices = async ({ query = {}, skip = 0, limit = 20 }) => {
    return await repository.getInvoices({ query, skip, limit });
};

export const getInvoiceById = async (id, clinicId = null, role = null) => {
    const invoice = await repository.getInvoiceById(id);
    if (!invoice) {
        throw new AppError('Invoice not found with that ID', 404);
    }
    if (role !== 'super_admin' && clinicId && invoice.clinicId && String(invoice.clinicId) !== String(clinicId)) {
        throw new AppError('Forbidden: Cannot access invoice from another clinic', 403);
    }
    return invoice;
};

export const updateInvoice = async (id, data, clinicId = null, role = null) => {
    const existing = await getInvoiceById(id, clinicId, role);

    let updatedPayload = { ...data };

    if (data.items || data.taxPercent !== undefined) {
        const itemsToUse = data.items || existing.items;
        const taxToUse = data.taxPercent !== undefined ? data.taxPercent : existing.taxPercent;
        const financials = calculateFinancials(itemsToUse, taxToUse);
        updatedPayload = { ...updatedPayload, ...financials };
    }

    if (data.status === 'Paid' && !existing.paymentDate && !data.paymentDate) {
        updatedPayload.paymentDate = new Date();
    }

    return await repository.updateInvoice(id, updatedPayload);
};

export const deleteInvoice = async (id, clinicId = null, role = null) => {
    await getInvoiceById(id, clinicId, role);
    return await repository.deleteInvoice(id);
};
