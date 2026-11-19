import * as skinService from '../services/skinChart.service.js';

export const getPatientChart = async (req, res, next) => {
    try {
        const { patientId } = req.params;
        const clinicId = req.clinicId;
        const userId = req.userId;

        const chart = await skinService.getOrCreateSkinChart(patientId, clinicId, userId);
        res.status(200).json({
            success: true,
            message: 'Skin treatment chart fetched successfully',
            data: chart
        });
    } catch (err) {
        next(err);
    }
};

export const createChart = async (req, res, next) => {
    try {
        const clinicId = req.clinicId || req.body.clinicId;
        if (!clinicId) {
            return res.status(400).json({
                success: false,
                message: "Clinic ID is required",
                errors: [{ message: "No clinic association found" }]
            });
        }
        const userId = req.userId;
        const newChart = await skinService.createSkinChart(req.body, clinicId, userId);
        res.status(201).json({
            success: true,
            message: 'Skin treatment chart initialized successfully',
            data: newChart
        });
    } catch (err) {
        next(err);
    }
};

export const updatePatientChart = async (req, res, next) => {
    try {
        const { patientId } = req.params;
        const clinicId = req.clinicId;
        const userId = req.userId;

        const updated = await skinService.updatePatientSkinChart(patientId, req.body, clinicId, userId);
        res.status(200).json({
            success: true,
            message: 'Skin treatment chart updated successfully',
            data: updated
        });
    } catch (err) {
        next(err);
    }
};

export const updateRegion = async (req, res, next) => {
    try {
        const { patientId } = req.params;
        const regionId = req.params.regionId || req.params.toothNumber;
        const clinicId = req.clinicId;
        const userId = req.userId;

        const updated = await skinService.updateRegion(patientId, regionId, req.body, clinicId, userId);
        res.status(200).json({
            success: true,
            message: `Region ${regionId} concern updated successfully`,
            data: updated
        });
    } catch (err) {
        next(err);
    }
};

export const addProcedure = async (req, res, next) => {
    try {
        const { patientId } = req.params;
        const clinicId = req.clinicId;
        const userId = req.userId;

        const updated = await skinService.addProcedure(patientId, req.body, clinicId, userId);
        res.status(201).json({
            success: true,
            message: 'Skin treatment procedure logged successfully',
            data: updated
        });
    } catch (err) {
        next(err);
    }
};

export const resetRegion = async (req, res, next) => {
    try {
        const { patientId } = req.params;
        const regionId = req.params.regionId || req.params.toothNumber;
        const clinicId = req.clinicId;
        const userId = req.userId;

        const updated = await skinService.resetRegion(patientId, regionId, clinicId, userId);
        res.status(200).json({
            success: true,
            message: `Region ${regionId} concern cleared successfully`,
            data: updated
        });
    } catch (err) {
        next(err);
    }
};

export const getHistory = async (req, res, next) => {
    try {
        const { patientId } = req.params;
        const clinicId = req.clinicId;
        const userId = req.userId;

        const history = await skinService.getHistory(patientId, clinicId, userId);
        res.status(200).json({
            success: true,
            message: 'Skin treatment procedure history fetched successfully',
            data: history
        });
    } catch (err) {
        next(err);
    }
};
