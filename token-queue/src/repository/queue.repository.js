import QueueToken from '../models/QueueToken.model.js';

export const getNextTokenNumber = async (date, doctorId, clinicId) => {
  const query = { $or: [{ date }, { queueDate: date }], doctorId };
  if (clinicId) query.clinicId = String(clinicId);
  
  const highest = await QueueToken.findOne(query).sort({ tokenNumber: -1 }).lean();
  let maxNum = 0;
  if (highest && highest.tokenNumber !== undefined) {
    if (typeof highest.tokenNumber === 'number') {
      maxNum = highest.tokenNumber;
    } else {
      const match = String(highest.tokenNumber).match(/\d+/);
      if (match) maxNum = parseInt(match[0], 10);
    }
  }
  return maxNum + 1;
};

export const countTokensForDateAndDoctor = async (queueDate, doctorId, clinicId) => {
  const query = { $or: [{ date: queueDate }, { queueDate }], doctorId };
  if (clinicId) query.clinicId = String(clinicId);
  return await QueueToken.countDocuments(query);
};

export const createToken = async (tokenData) => {
  const token = new QueueToken(tokenData);
  return await token.save();
};

export const findTokenById = async (tokenId) => {
  return await QueueToken.findById(tokenId).lean();
};

export const updateTokenStatus = async (tokenId, updateFields) => {
  return await QueueToken.findByIdAndUpdate(
    tokenId,
    { $set: updateFields },
    { new: true, runValidators: true }
  ).lean();
};

export const getLiveQueue = async ({ queueDate, doctorId, statusList, clinicId }) => {
  const query = { $or: [{ date: queueDate }, { queueDate }] };
  if (doctorId) query.doctorId = doctorId;
  if (clinicId) query.clinicId = String(clinicId);
  if (statusList && statusList.length > 0) {
    query.status = { $in: statusList };
  }

  return await QueueToken.find(query)
    .sort({ tokenNumber: 1 })
    .lean();
};

export const getAllTokensPaginated = async ({ query, limit = 20, skip = 0 }) => {
  const [tokens, total] = await Promise.all([
    QueueToken.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    QueueToken.countDocuments(query),
  ]);

  return { tokens, total };
};
