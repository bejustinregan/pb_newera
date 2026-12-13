import { Logo } from "@/app/components/logo";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-8 px-4 py-6 sm:px-6">
      <h1>
        <Logo />
      </h1>
      <LoginForm />
      <p className="text-center text-sm opacity-60">
        Belum punya akun atau lupa password? Hubungi admin.
      </p>
    </main>
  );
}
