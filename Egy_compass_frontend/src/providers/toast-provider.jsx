"use client";

import { Toaster } from 'sonner';

export function ToastProvider(props) {
  return (
    <Toaster 
      theme="system" 
      position="top-right"
      toastOptions={{
        className: 'gilded-toast',
        success: {
          className: 'gilded-toast gilded-toast-success',
        },
        error: {
          className: 'gilded-toast gilded-toast-error',
        },
        info: {
          className: 'gilded-toast gilded-toast-info',
        },
      }}
      {...props} 
    />
  );
}
