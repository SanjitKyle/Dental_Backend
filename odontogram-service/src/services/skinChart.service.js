import * as skinRepo from '../repository/skinChart.repository.js';
import AppError from '../utils/AppError.js';

export const getOrCreateSkinChart = async (patientId, clinicId, userId) => {
    let chart = await skinRepo.findByPatientId(patientId, clinicId);
    if (!chart) {
        chart = await skinRepo.create({
            patientId,
            clinicId,
            view: 'Face',
            bodySide: 'front',
            regions: new Map(),
            updatedBy: userId
        });
    }
    return chart;
};

export const createSkinChart = async (data, clinicId, userId) => {
    const existing = await skinRepo.findByPatientId(data.patientId, clinicId);
    if (existing) {
        return await updatePatientSkinChart(data.patientId, data, clinicId, userId);
    }
    return await skinRepo.create({
        ...data,
        clinicId,
        updatedBy: userId
    });
};

export const updatePatientSkinChart = async (patientId, data, clinicId, userId) => {
    const payload = {
        ...data,
        updatedBy: userId,
        updatedAt: new Date()
    };
    delete payload.clinicId; // Prevent changing clinic ownership
    delete payload._id;

    const updated = await skinRepo.updateByPatientId(patientId, payload, clinicId);
    return updated;
};

export const updateRegion = async (patientId, regionId, concernData, clinicId, userId) => {
    let chart = await getOrCreateSkinChart(patientId, clinicId, userId);

    const regionsMap = chart.regions || new Map();
    regionsMap.set(regionId, {
        concern: concernData.concern || '',
        severity: concernData.severity || 'Mild',
        recommendedTreatment: concernData.recommendedTreatment || '',
        notes: concernData.notes || ''
    });

    chart.regions = regionsMap;
    chart.updatedBy = userId;
    chart.updatedAt = new Date();
    return await chart.save();
};

export const addProcedure = async (patientId, procedureData, clinicId, userId) => {
    let chart = await getOrCreateSkinChart(patientId, clinicId, userId);

    const newLog = {
        procedureName: procedureData.procedureName,
        regionId: procedureData.regionId,
        performedBy: procedureData.performedBy || userId,
        date: procedureData.date ? new Date(procedureData.date) : new Date(),
        reactionNotes: procedureData.reactionNotes || '',
        nextSessionDue: procedureData.nextSessionDue ? new Date(procedureData.nextSessionDue) : null
    };

    chart.history.push(newLog);
    chart.updatedBy = userId;
    chart.updatedAt = new Date();
    return await chart.save();
};

export const resetRegion = async (patientId, regionId, clinicId, userId) => {
    let chart = await getOrCreateSkinChart(patientId, clinicId, userId);

    if (chart.regions) {
        chart.regions.delete(regionId);
    }
    chart.updatedBy = userId;
    chart.updatedAt = new Date();
    return await chart.save();
};

export const getHistory = async (patientId, clinicId, userId) => {
    const chart = await getOrCreateSkinChart(patientId, clinicId, userId);
    return chart.history || [];
};
