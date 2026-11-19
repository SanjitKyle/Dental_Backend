import jwt from 'jsonwebtoken';

async function generateToken(payload) {
    const jwtSecretKey = process.env.SECRET_KEY || process.env.JWT_SECRET || 'HOSPITAL_MAN';
    if (!jwtSecretKey) {
        throw new Error('JWT signing secret is not configured');
    }
    return jwt.sign(payload, jwtSecretKey, { expiresIn: '7d' });
}

export default generateToken;
