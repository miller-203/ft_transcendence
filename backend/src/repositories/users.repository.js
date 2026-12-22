const { prisma } = require("../config/prisma");

async function getUserAvatar(userId)
{
    const avatar = await prisma.user.findUnique({
        where:{
            id: userId
        },
        select:{
            id: true,
            avatar: true
        }
    });

    return avatar;
}



async function  updateUserAvatar(userId,  avatar) 
{
    const updatedAvatar = await prisma.user.update({
        where:{
            id: userId
        },
        data:{
            avatar: avatar
        },
        select:{
            id: true,
            avatar: true
        }
    }); 
    return updatedAvatar;
}


module.exports = {
    updateUserAvatar, getUserAvatar
}