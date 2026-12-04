import { UserRole, UserStatus } from "@prisma/client";
import * as bcrypt from 'bcryptjs';
import config from "../config";
import prisma from "../shared/prisma";

const seedSuperAdmin = async () => {
    const superAdminEmail = process.env.SUPER_ADMIN_EMAIL?.trim();
    const superAdminPassword = process.env.SUPER_ADMIN_PASSWORD;
    const superAdminName = process.env.SUPER_ADMIN_NAME?.trim();
    const superAdminContactNumber = process.env.SUPER_ADMIN_CONTACT_NUMBER?.trim();

    if (
        !superAdminEmail ||
        !superAdminPassword ||
        !superAdminName ||
        !superAdminContactNumber
    ) {
        const missingVariables = [
            !superAdminEmail && "SUPER_ADMIN_EMAIL",
            !superAdminPassword && "SUPER_ADMIN_PASSWORD",
            !superAdminName && "SUPER_ADMIN_NAME",
            !superAdminContactNumber && "SUPER_ADMIN_CONTACT_NUMBER",
        ].filter((variable): variable is string => Boolean(variable));

        throw new Error(
            `Missing required super admin environment variables: ${missingVariables.join(", ")}`
        );
    }

    const hashedPassword = await bcrypt.hash(
        superAdminPassword,
        Number(config.salt_round)
    );

    await prisma.$transaction(async (transactionClient) => {
        await transactionClient.user.upsert({
            where: { email: superAdminEmail },
            update: {
                password: hashedPassword,
                role: UserRole.SUPER_ADMIN,
                status: UserStatus.ACTIVE,
                needPasswordChange: false,
            },
            create: {
                email: superAdminEmail,
                password: hashedPassword,
                role: UserRole.SUPER_ADMIN,
                status: UserStatus.ACTIVE,
                needPasswordChange: false,
            },
        });

        await transactionClient.admin.upsert({
            where: { email: superAdminEmail },
            update: {
                name: superAdminName,
                contactNumber: superAdminContactNumber,
                isDeleted: false,
            },
            create: {
                email: superAdminEmail,
                name: superAdminName,
                contactNumber: superAdminContactNumber,
            },
        });
    }, {
        maxWait: 30_000,
        timeout: 30_000,
    });

    console.log("Super admin user and admin profile are synced.");
};

export default seedSuperAdmin;
