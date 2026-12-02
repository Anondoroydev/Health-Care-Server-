import { UserRole } from "@prisma/client";
import * as bcrypt from 'bcryptjs';
import config from "../config";
import prisma from "../shared/prisma";

const seedSuperAdmin = async () => {
    try {
        const superAdminEmail = process.env.SUPER_ADMIN_EMAIL;
        const superAdminPassword = process.env.SUPER_ADMIN_PASSWORD;

        if (!superAdminEmail || !superAdminPassword) {
            console.log("Super admin environment variables are not configured!");
            return;
        }

        const hashedPassword = await bcrypt.hash(superAdminPassword, Number(config.salt_round));
        const superAdminData = await prisma.user.upsert({
            where: { email: superAdminEmail },
            update: {
                password: hashedPassword,
                role: UserRole.SUPER_ADMIN,
                status: "ACTIVE",
                needPasswordChange: false
            },
            create: {
                email: superAdminEmail,
                password: hashedPassword,
                role: UserRole.SUPER_ADMIN,
                status: "ACTIVE",
                needPasswordChange: false
            }
        });

        console.log("Super admin is synced with environment configuration.", superAdminData.email);
    }
    catch (err) {
        console.error(err);
    }
};

export default seedSuperAdmin;
