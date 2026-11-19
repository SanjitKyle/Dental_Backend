import LabOrder from '../models/LabOrder.model.js';

export const create = async (orderData) => {
    const order = new LabOrder(orderData);
    return await order.save();
};

export const findById = async (id, clinicId = null, role = null) => {
    const query = { _id: id };
    if (role !== 'super_admin' && clinicId) {
        query.clinicId = String(clinicId);
    }
    return await LabOrder.findOne(query);
};

export const findAll = async (query = {}, { skip = 0, limit = 20, sort = { createdAt: -1 } } = {}) => {
    const [orders, total] = await Promise.all([
        LabOrder.find(query).sort(sort).skip(skip).limit(limit),
        LabOrder.countDocuments(query)
    ]);
    return { orders, total };
};

export const updateById = async (id, updateData, clinicId = null, role = null) => {
    const query = { _id: id };
    if (role !== 'super_admin' && clinicId) {
        query.clinicId = String(clinicId);
    }
    return await LabOrder.findOneAndUpdate(
        query,
        { $set: updateData },
        { new: true, runValidators: true }
    );
};

export const deleteById = async (id, clinicId = null, role = null) => {
    const query = { _id: id };
    if (role !== 'super_admin' && clinicId) {
        query.clinicId = String(clinicId);
    }
    return await LabOrder.findOneAndDelete(query);
};
