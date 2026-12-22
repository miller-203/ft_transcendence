const { z } = require("zod");

const passwordBytes = (value) => Buffer.byteLength(value, "utf8") <= 72;
const presetAvatars = Array.from({ length: 8 }, (_, index) => `/avatars/avatar-${index + 1}.svg`);
const firstNameSchema = z.string().trim().min(1, "First name is required").max(100, "First name must be at most 100 characters");
const lastNameSchema = z.string().trim().min(1, "Last name is required").max(100, "Last name must be at most 100 characters");
const usernameSchema = z.string().trim().min(3, "Username must be at least 3 characters").max(10, "Username must be at most 10 characters").regex(/^[a-zA-Z0-9_]+$/, "Username can use only letters, numbers, and underscores").transform((value) => value.toLowerCase());
const bioSchema = z.string().trim().max(2000, "Bio must be at most 2000 characters");

const registerSchema = z.object({
    firstName: firstNameSchema,
    lastName: lastNameSchema,
    username: usernameSchema,
    email: z.string().trim().max(254, "Email must be at most 254 characters").email("A valid email address is required").transform((value) => value.toLowerCase()),
    password: z.string().min(8, "Password must be at least 8 characters").refine(passwordBytes, "Password must be at most 72 bytes"),
    type: z.enum(["STUDENT", "TEACHER"], { error: "Type must be STUDENT or TEACHER" }),
    bio: bioSchema.nullable().optional(),
    avatar: z.literal("/avatars/avatar-1.svg").nullable().optional(),
    role: z.never({ error: "Role is assigned by the server" }).optional(),
    status: z.never({ error: "Status is assigned by the server" }).optional(),
}).strip();

const profileUpdateSchema = z.object({
    firstName: firstNameSchema.optional(),
    lastName: lastNameSchema.optional(),
    username: usernameSchema.optional(),
    bio: bioSchema.nullable().optional(),
    avatar: z.enum(presetAvatars).nullable().optional(),
}).strict().refine((data) => Object.keys(data).length > 0, "Provide at least one profile field");

const adminUpdateSchema = registerSchema
    .omit({ password: true, email: true, role: true, status: true, avatar: true })
    .extend({
        status: z.enum(["ACTIVE", "BANNED"]),
        role: z.enum(["MODERATOR", "USER"]),
        avatar: z.enum(presetAvatars).nullable().optional(),
    })
    .partial()
    .strict()
    .refine((data) => Object.keys(data).length > 0, "Provide at least one change");

const loginSchema = z.object({
    identifier: z.string().trim().min(1, "Username or email is required").max(254, "Username or email is too long").transform((value) => value.toLowerCase()),
    password: z.string().min(1, "Password is required").refine(passwordBytes, "Password must be at most 72 bytes"),
});

function formatIssues(error) {
    return Object.fromEntries(error.issues.map((issue) => [issue.path[0] || "form", issue.message]));
}

module.exports = { loginSchema, registerSchema, adminUpdateSchema, profileUpdateSchema, formatIssues };
