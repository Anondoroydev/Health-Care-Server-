import { z } from "zod";

const create = z.object({
    title: z.string({
        error: "Title is required!"
    }).trim().min(3, "Title must be at least 3 characters long")
});

export const SpecialtiesValidtaion = {
    create
}