import { redirect } from "next/navigation";

export default function PasswordResetOtpPage() {
  redirect("/verify-otp");
}
