const bcrypt = require("bcrypt");
const { prisma } = require("./prisma");

async function createAdmin() {
    try {
        const adminEmail = process.env.adminEmail;
        const adminPassword = process.env.adminPassword;

        if (!adminEmail || !adminPassword) {
            throw new Error("Admin credentials are missing from environment variables");
        }

        const existingAdmin = await prisma.user.findFirst({
            where: {
                role: "ADMIN"
            }
        });

        if (existingAdmin) {
            console.log("Admin user already exists.");
            return;
        }

        const hashedPassword = await bcrypt.hash(adminPassword + process.env.PasswordSalt, 12);

        await prisma.user.create({
            data: {
                firstName: "miller",
                lastName: "vance",
                username: "admin",
                bio: "Admin user for managing the application",
                avatar: "../assets/avatars/admin-avatar.png",
                email: adminEmail,
                password: hashedPassword,
                isOnline: true,
                status: "ACTIVE",
                role: "ADMIN"
            }
        });

        console.log("Admin user created successfully!");
    } catch (error) {
        console.error("Error creating admin:", error);
        throw error;
    } finally {
        await prisma.$disconnect();
    }
};

module.exports = { createAdmin };