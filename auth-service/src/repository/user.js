
import User from '../models/user.model.js'
export const RegisterNewUser=async(data)=>{
    try{
        const newUser=await User.create(data);
        return newUser;

    }catch(error)
    {
        console.log('error',error);
        throw error;
    }
}
export const GetUserByEmail=async(email)=>{
    try{
        const user=await User.findOne({email});
        return user;
    }catch(error)
    {
        console.log('error',error);
        throw error;
    }
}

export const GetUserById=async(id)=>{
    try{
        const user=await User.findById(id);
        return user;
    }catch(error)
    {
        console.log('error',error);
        throw error;
    }
}

export const GetUserByResetToken=async(hashedToken)=>{
    try{
        const user=await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: Date.now() }
        });
        return user;
    }catch(error)
    {
        console.log('error',error);
        throw error;
    }
}
