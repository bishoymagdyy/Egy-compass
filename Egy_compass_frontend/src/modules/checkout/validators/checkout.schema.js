import { z } from "zod";

export const checkoutSchema = z.object({
  groupSize: z.coerce.number().int().min(1, "Group size must be at least 1").max(100, "Maximum group size is 100").default(1),
  specialRequests: z.string().max(500, "Special requests cannot exceed 500 characters").optional(),
  
  billingData: z.object({
    first_name: z.string().min(2, "First name is too short").max(50, "First name is too long"),
    last_name: z.string().min(2, "Last name is too short").max(50, "Last name is too long"),
    email: z.string().email("Invalid email address"),
    phone_number: z.string().min(10, "Phone number is too short").max(15, "Phone number is too long"),
  }),
  
  paymentMethod: z.enum(["card", "wallet"], {
    required_error: "Please select a payment method",
  })
});
