import * as labRepo from '../repository/labOrder.repository.js';

export const createOrder = async (orderData) => {
    return await labRepo.create(orderData);
};

export const getOrderById = async (id, clinicId = null, role = null) => {
    const order = await labRepo.findById(id, clinicId, role);
    if (!order) {
        const error = new Error('Lab order not found');
        error.statusCode = 404;
        throw error;
    }
    return order;
};

export const listOrders = async ({ query = {}, skip = 0, limit = 20, stage = null, clinicId = null, role = null }) => {
    const filter = { ...query };
    if (role !== 'super_admin' || clinicId) {
        if (clinicId) {
            filter.clinicId = String(clinicId);
        } else {
            filter.clinicId = '__unauthorized_no_clinic__';
        }
    }
    if (stage) {
        filter.status = stage;
    }
    return await labRepo.findAll(filter, { skip, limit });
};

export const updateOrder = async (id, updateData, clinicId = null, role = null) => {
    await getOrderById(id, clinicId, role);
    delete updateData.clinicId;
    delete updateData._id;
    return await labRepo.updateById(id, updateData, clinicId, role);
};

export const updateStatus = async (id, status, clinicId = null, role = null) => {
    await getOrderById(id, clinicId, role);
    const updateFields = { status };
    if (status === 'Received at Clinic' || status === 'Stocked') {
        updateFields.receivedDate = new Date();
    }
    return await labRepo.updateById(id, updateFields, clinicId, role);
};

export const deleteOrder = async (id, clinicId = null, role = null) => {
    await getOrderById(id, clinicId, role);
    return await labRepo.deleteById(id, clinicId, role);
};
