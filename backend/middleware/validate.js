import { z } from "zod";
const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid ObjectId");
export const sanitize = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({ body: req.body, query: req.query, params: req.params });
  if (!result.success) return res.status(400).json({ message: "Validation failed", errors: result.error.flatten() });
  req.validated = result.data;
  next();
};
export const appointmentCreateSchema = z.object({
  body: z.object({
    patientId: objectId,
    doctorId: objectId,
    date: z.string().optional(),
    dateTime: z.string().optional(),
    reason: z.string().max(500).transform(s => s.replace(/<[^>]*>/g, "")).optional(),
  }).refine(d => d.date || d.dateTime, { message: "date or dateTime required" }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough(),
});
export const appointmentStatusSchema = z.object({
  body: z.object({ status: z.enum(["Scheduled","Completed","Cancelled","Expired"]) }),
  query: z.object({}).passthrough(),
  params: z.object({ id: objectId }),
});
export const doctorCreateSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100).transform(s => s.replace(/<[^>]*>/g, "").trim()),
    specialization: z.string().min(2).max(100),
    phone: z.string().min(7).max(20),
    email: z.string().email(),
    availableDays: z.array(z.enum(["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"])).optional(),
    availableTime: z.string().max(50).optional(),
    status: z.enum(["Active","On Leave"]).optional(),
    channelFee: z.coerce.number().min(0).max(100000),
  }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough(),
});
export const doctorUpdateSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100).transform(s => s.replace(/<[^>]*>/g, "").trim()).optional(),
    specialization: z.string().min(2).max(100).optional(),
    phone: z.string().min(7).max(20).optional(),
    email: z.string().email().optional(),
    availableDays: z.array(z.enum(["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"])).optional(),
    availableTime: z.string().max(50).optional(),
    status: z.enum(["Active","On Leave"]).optional(),
    channelFee: z.coerce.number().min(0).max(100000).optional(),
  }).strict(),
  query: z.object({}).passthrough(),
  params: z.object({ id: objectId }),
});
export const patientCreateSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100).transform(s => s.replace(/<[^>]*>/g, "").trim()),
    phone: z.string().min(7).max(20),
    email: z.string().email().optional().or(z.literal("")),
    dateOfBirth: z.string().min(1),
    gender: z.enum(["Male","Female","Other"]),
    address: z.string().min(3).max(500).transform(s => s.replace(/<[^>]*>/g, "").trim()),
    age: z.coerce.number().min(0).max(150).optional(),
    notes: z.string().max(1000).transform(s => s.replace(/<[^>]*>/g, "")).optional(),
    status: z.enum(["Active","Inactive"]).optional(),
  }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough(),
});
export const patientUpdateSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100).transform(s => s.replace(/<[^>]*>/g, "").trim()).optional(),
    phone: z.string().min(7).max(20).optional(),
    email: z.string().email().optional().or(z.literal("")),
    dateOfBirth: z.string().min(1).optional(),
    gender: z.enum(["Male","Female","Other"]).optional(),
    address: z.string().min(3).max(500).transform(s => s.replace(/<[^>]*>/g, "").trim()).optional(),
    age: z.coerce.number().min(0).max(150).optional(),
    notes: z.string().max(1000).transform(s => s.replace(/<[^>]*>/g, "")).optional(),
    status: z.enum(["Active","Inactive"]).optional(),
  }).strict(),
  query: z.object({}).passthrough(),
  params: z.object({ id: objectId }),
});
export const invoiceStatusSchema = z.object({
  body: z.object({ status: z.enum(["Pending","Paid"]) }),
  query: z.object({}).passthrough(),
  params: z.object({ id: objectId }),
});
export const idParamSchema = z.object({ body: z.object({}).passthrough(), query: z.object({}).passthrough(), params: z.object({ id: objectId }) });
