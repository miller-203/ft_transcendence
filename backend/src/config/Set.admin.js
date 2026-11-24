const bcrypt = require("bcrypt");
const prisma = require("./prisma");

const createAdmin = async () => {
    try {
        const adminEmail = process.env.ADMIN_EMAIL;
        const adminPassword = process.env.ADMIN_PASSWORD;

        if (!adminEmail || !adminPassword) {
            throw new Error("Admin credentials are missing from environment variables");
        }

        const existingAdmin = await prisma.user.findUnique({
            where: { role: "ADMIN" },
        });

        if (existingAdmin) {
            console.log("Admin user already exists.");
            return;
        }

        const hashedPassword = await bcrypt.hash(adminPassword, 12);

        await prisma.user.create({
            data: {
                email: adminEmail,
                password: hashedPassword,
                name: "Admin",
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

module.exports = createAdmin;