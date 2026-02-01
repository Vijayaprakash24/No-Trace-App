/// <reference types="expo/env" />

declare namespace NodeJS {
  interface ProcessEnv {
    EXPO_PUBLIC_API_URL: string;
    EXPO_PUBLIC_EMAILJS_SERVICEID: string;
    EXPO_PUBLIC_EMAILJS_TEMPLATE: string;
    EXPO_PUBLIC_EMAILJS_PUBLICID: string;
  }
}
