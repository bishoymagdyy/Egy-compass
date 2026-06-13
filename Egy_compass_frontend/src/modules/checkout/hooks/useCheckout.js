import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { checkoutService } from "../services/checkout.service";

export const useCreateBooking = () => {
  return useMutation({
    mutationFn: checkoutService.createBooking,
    onError: (error) => {
      const message = error?.response?.data?.message || "Failed to create booking.";
      toast.error(message);
    },
  });
};

export const useInitiatePayment = () => {
  return useMutation({
    mutationFn: checkoutService.initiatePayment,
    onError: (error) => {
      const message = error?.response?.data?.message || "Failed to initiate payment session.";
      toast.error(message);
    },
  });
};
