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
                id: uuid(),
                firstName: "miller",
                lastName: "vance",
                username: "admin",
                Bio: "Admin user for managing the application",
                email: adminEmail,
                password: hashedPassword,
                status: "ACTIVE",
                role: "ADMIN",
                name: "Admin"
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