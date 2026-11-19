import * as labService from '../services/labOrder.service.js';

export const createLabOrder = async (req, res, next) => {
    try {
        const clinicId = req.clinicId || req.body.clinicId;
        if (!clinicId) {
            return res.status(400).json({
                success: false,
                message: "Clinic ID is required",
                errors: [{ message: "No clinic association found" }]
            });
        }
        const clinicName = req.clinicName || req.body.clinicName || '';

        const orderData = {
            ...req.body,
            clinicId: String(clinicId),
            clinicName,
            createdBy: req.userId || 'system'
        };

        const newOrder = await labService.createOrder(orderData);
        res.status(201).json({
            success: true,
            message: 'Lab / formulation order created successfully',
            data: newOrder
        });
    } catch (err) {
        next(err);
    }
};

export const getAllLabOrders = async (req, res, next) => {
    try {
        const { page: rawPage, limit: rawLimit, stage, status } = req.query;
        const page = Math.max(1, parseInt(rawPage, 10) || 1);
        const limit = Math.max(1, parseInt(rawLimit, 10) || 20);
        const skip = (page - 1) * limit;

        const stageFilter = stage || status || null;
        const { orders, total } = await labService.listOrders({
            skip,
            limit,
            stage: stageFilter,
            clinicId: req.clinicId,
            role: req.role
        });

        const totalPages = Math.ceil(total / limit) || 1;

        res.status(200).json({
            success: true,
            message: 'Lab orders fetched successfully',
            data: orders,
            meta: {
                page,
                limit,
                total,
                totalPages
            }
        });
    } catch (err) {
        next(err);
    }
};

export const getLabOrderById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const order = await labService.getOrderById(id, req.clinicId, req.role);
        res.status(200).json({
            success: true,
            message: 'Lab order details fetched successfully',
            data: order
        });
    } catch (err) {
        next(err);
    }
};

export const updateLabOrder = async (req, res, next) => {
    try {
        const { id } = req.params;
        const updated = await labService.updateOrder(id, req.body, req.clinicId, req.role);
        res.status(200).json({
            success: true,
            message: 'Lab order updated successfully',
            data: updated
        });
    } catch (err) {
        next(err);
    }
};

export const updateLabOrderStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        if (!status) {
            return res.status(400).json({
                success: false,
                message: 'Status is required',
                errors: [{ message: 'Status field missing' }]
            });
        }
        const updated = await labService.updateStatus(id, status, req.clinicId, req.role);
        res.status(200).json({
            success: true,
            message: `Lab order status advanced to ${status}`,
            data: updated
        });
    } catch (err) {
        next(err);
    }
};

export const deleteLabOrder = async (req, res, next) => {
    try {
        const { id } = req.params;
        await labService.deleteOrder(id, req.clinicId, req.role);
        res.status(200).json({
            success: true,
            message: 'Lab order cancelled / deleted successfully'
        });
    } catch (err) {
        next(err);
    }
};
