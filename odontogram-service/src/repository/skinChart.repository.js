import SkinChart from '../models/SkinChart.model.js';

export const findByPatientId = async (patientId, clinicId = null) => {
    const query = { patientId };
    if (clinicId) query.clinicId = String(clinicId);
    return await SkinChart.findOne(query);
};

export const create = async (chartData) => {
    const chart = new SkinChart(chartData);
    return await chart.save();
};

export const updateByPatientId = async (patientId, updateData, clinicId = null) => {
    const query = { patientId };
    if (clinicId) query.clinicId = String(clinicId);
    return await SkinChart.findOneAndUpdate(
        query,
        { $set: updateData },
        { new: true, runValidators: true, upsert: true }
    );
};
