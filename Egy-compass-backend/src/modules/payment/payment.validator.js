const { z } = require('zod');

exports.checkoutSchema = z.object({
  referenceId: z.string()
    .trim()
    .min(1, 'Reference ID is required')
    .min(1, 'Invalid ID format'),
  referenceType: z.enum(['TourBooking', 'Itinerary'], {
    required_error: "Reference Type is required",
    invalid_type_error: "Type must be 'TourBooking' or 'Itinerary'"
  }),
  paymentMethod: z.enum(['card', 'wallet'], {
    required_error: "Payment method is required",
    invalid_type_error: "Payment method must be 'card' or 'wallet'"
  }),
  billingData: z.object({
    first_name: z.string().min(2, 'First name is too short').max(50),
    last_name: z.string().min(2, 'Last name is too short').max(50),
    email: z.string().email('Invalid email address'),
    phone_number: z.string()
      .min(10, 'Phone must be at least 10 digits')
      .max(15, 'Phone cannot exceed 15 digits'),
  })
});

// Note: We don't strictly validate webhook bodies with Zod because standardizing external 
// arbitrary webhook shapes from third party gateways can be brittle. We rely on HMAC instead.
